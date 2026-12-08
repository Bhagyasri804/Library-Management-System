package com.library.management;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.library.management.model.Book;
import com.library.management.model.BorrowRecord;
import com.library.management.model.BorrowStatus;
import com.library.management.model.Reservation;
import com.library.management.model.ReservationStatus;
import com.library.management.model.Role;
import com.library.management.model.User;
import com.library.management.repository.BookRepository;
import com.library.management.repository.BorrowRecordRepository;
import com.library.management.repository.CategoryRepository;
import com.library.management.repository.ReadingChallengeRepository;
import com.library.management.repository.ReservationRepository;
import com.library.management.repository.UserRepository;
import com.library.management.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.YearMonth;

import static org.hamcrest.Matchers.equalTo;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class LibraryIntelligenceIntegrationTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private BorrowRecordRepository borrowRecordRepository;

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private ReadingChallengeRepository readingChallengeRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private MockMvc mockMvc;
    private User testStudent;
    private String adminToken;
    private String studentToken;
    private String librarianToken;
    private long isbnSequence;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(springSecurity())
                .build();

        reservationRepository.deleteAll();
        readingChallengeRepository.deleteAll();
        borrowRecordRepository.deleteAll();
        bookRepository.deleteAll();
        categoryRepository.deleteAll();
        userRepository.deleteAll();
        isbnSequence = 0;

        User admin = saveUser("Admin Intelligence", "ADMIN");
        testStudent = saveUser("Student Intelligence", "STUDENT");
        User librarian = saveUser("Librarian Intelligence", "LIBRARIAN");
        adminToken = jwtTokenProvider.generateToken(admin);
        studentToken = jwtTokenProvider.generateToken(testStudent);
        librarianToken = jwtTokenProvider.generateToken(librarian);
    }

    @Test
    void demandRanksBooksByIssueDateAndValidatesPeriods() throws Exception {
        Book popular = saveBook("Popular title", 5, 4);
        Book occasional = saveBook("Occasional title", 3, 3);
        Book oldActivity = saveBook("Old activity", 2, 2);
        saveBorrows(popular, 3, 5);
        saveBorrow(occasional, LocalDate.now().minusDays(20));
        saveBorrow(occasional, LocalDate.now().minusDays(80));
        saveBorrow(oldActivity, LocalDate.now().minusDays(120));

        mockMvc.perform(get("/api/admin/intelligence/demand")
                        .param("days", "30")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].bookId", equalTo(popular.getId().intValue())))
                .andExpect(jsonPath("$[0].borrowCount", equalTo(3)))
                .andExpect(jsonPath("$[1].bookId", equalTo(occasional.getId().intValue())))
                .andExpect(jsonPath("$[1].borrowCount", equalTo(1)));

        mockMvc.perform(get("/api/admin/intelligence/demand")
                        .param("days", "90")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[1].borrowCount", equalTo(2)));

        mockMvc.perform(get("/api/admin/intelligence/demand")
                        .param("days", "180")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[2].bookId", equalTo(oldActivity.getId().intValue())))
                .andExpect(jsonPath("$[2].borrowCount", equalTo(1)));

        mockMvc.perform(get("/api/admin/intelligence/demand")
                        .param("days", "45")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void stockRiskHandlesZeroAvailabilityAndZeroInventorySafely() throws Exception {
        Book outOfStock = saveBook("Out of stock title", 2, 0);
        Book noInventory = saveBook("Zero inventory title", 0, 0);
        saveBorrows(outOfStock, 6, 8);

        String response = mockMvc.perform(get("/api/admin/intelligence/stock-risks")
                        .param("days", "90")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode risks = objectMapper.readTree(response);
        JsonNode outOfStockRisk = findBook(risks, outOfStock.getId());
        assertNotNull(outOfStockRisk);
        assertEquals(100, outOfStockRisk.get("riskScore").asInt());
        assertEquals("CRITICAL", outOfStockRisk.get("riskLevel").asText());
        assertEquals(0, outOfStockRisk.get("book").get("availableCopies").asInt());

        JsonNode noInventoryRisk = findBook(risks, noInventory.getId());
        assertNotNull(noInventoryRisk);
        assertEquals(0, noInventoryRisk.get("riskScore").asInt());
        assertEquals("LOW", noInventoryRisk.get("riskLevel").asText());

        assertTrue(noInventoryRisk.get("book").get("inventoryDataValid").asBoolean());
    }

    @Test
    void monthlyTrendReportsIncreasingBorrowingFromRecordedIssues() throws Exception {
        for (int monthsAgo = 5; monthsAgo >= 3; monthsAgo--) {
            saveBorrows(saveBook("Earlier " + monthsAgo, 3, 3), 1,
                    YearMonth.now().minusMonths(monthsAgo).atDay(5));
        }
        for (int monthsAgo = 2; monthsAgo >= 0; monthsAgo--) {
            saveBorrows(saveBook("Recent " + monthsAgo, 3, 3), 3,
                    YearMonth.now().minusMonths(monthsAgo).atDay(5));
        }

        mockMvc.perform(get("/api/admin/intelligence/trends")
                        .param("months", "6")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.direction", equalTo("INCREASING")))
                .andExpect(jsonPath("$.previousPeriodBorrowCount", equalTo(3)))
                .andExpect(jsonPath("$.recentPeriodBorrowCount", equalTo(9)))
                .andExpect(jsonPath("$.monthlyBorrowCounts.length()", equalTo(6)));
    }

    @Test
    void monthlyTrendReportsDecreasingBorrowing() throws Exception {
        for (int monthsAgo = 5; monthsAgo >= 3; monthsAgo--) {
            saveBorrows(saveBook("Earlier " + monthsAgo, 3, 3), 3,
                    YearMonth.now().minusMonths(monthsAgo).atDay(5));
        }
        saveBorrows(saveBook("Recent activity", 3, 3), 2,
                YearMonth.now().minusMonths(2).atDay(5));

        mockMvc.perform(get("/api/admin/intelligence/trends")
                        .param("months", "6")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.direction", equalTo("DECREASING")))
                .andExpect(jsonPath("$.previousPeriodBorrowCount", equalTo(9)))
                .andExpect(jsonPath("$.recentPeriodBorrowCount", equalTo(2)));
    }

    @Test
    void monthlyTrendReportsStableBorrowingAndRejectsUnsupportedWindow() throws Exception {
        for (int monthsAgo = 5; monthsAgo >= 0; monthsAgo--) {
            saveBorrows(saveBook("Stable " + monthsAgo, 3, 3), 2,
                    YearMonth.now().minusMonths(monthsAgo).atDay(5));
        }

        mockMvc.perform(get("/api/admin/intelligence/trends")
                        .param("months", "6")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.direction", equalTo("STABLE")))
                .andExpect(jsonPath("$.changePercentage", equalTo(0.0)));

        mockMvc.perform(get("/api/admin/intelligence/trends")
                        .param("months", "25")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void purchaseSuggestionsUseBorrowingsAndReservationsWithoutChangingStock() throws Exception {
        Book highDemand = saveBook("High demand title", 4, 0);
        saveBorrows(highDemand, 9, 4);
        saveReservation(highDemand, LocalDate.now().minusDays(2), ReservationStatus.PENDING);
        saveReservation(highDemand, LocalDate.now().minusDays(10), ReservationStatus.COMPLETED);
        saveReservation(highDemand, LocalDate.now().minusDays(12), ReservationStatus.CANCELLED);

        String response = mockMvc.perform(get("/api/admin/intelligence/purchase-recommendations")
                        .param("days", "90")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        JsonNode recommendations = objectMapper.readTree(response);
        JsonNode recommendation = findBook(recommendations, highDemand.getId());

        assertNotNull(recommendation);
        assertEquals(4, recommendation.get("additionalCopies").asInt());
        assertEquals(2, recommendation.get("book").get("reservationCount").asInt());
        assertEquals(0, bookRepository.findById(highDemand.getId()).orElseThrow().getAvailableCopies());
    }

    @Test
    void underutilizedReportDistinguishesNewBooksAndInsufficientHistory() throws Exception {
        Book established = saveBook("Established quiet title", 2, 2);
        Book recentlyAdded = saveBook("New quiet title", 2, 2);
        Book active = saveBook("Active title", 2, 2);
        jdbcTemplate.update("UPDATE books SET created_at = ? WHERE id = ?",
                Timestamp.valueOf(LocalDate.now().minusDays(150).atStartOfDay()), established.getId());
        saveBorrows(active, 2, 15);

        String response = mockMvc.perform(get("/api/admin/intelligence/underutilized")
                        .param("days", "90")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        JsonNode underutilized = objectMapper.readTree(response);

        assertEquals("UNDERUTILIZED", findBook(underutilized, established.getId())
                .get("classification").asText());
        assertEquals("NEW", findBook(underutilized, recentlyAdded.getId())
                .get("classification").asText());
        assertNull(findBook(underutilized, active.getId()));
    }

    @Test
    void emptyDatabaseReturnsEmptyAnalyticsAndInsufficientTrendHistory() throws Exception {
        mockMvc.perform(get("/api/admin/intelligence/overview")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalBooksAnalyzed", equalTo(0)))
                .andExpect(jsonPath("$.highRiskBooks", equalTo(0)))
                .andExpect(jsonPath("$.purchaseRecommendationCount", equalTo(0)))
                .andExpect(jsonPath("$.topDemandedBooks.length()", equalTo(0)))
                .andExpect(jsonPath("$.demandTrend.direction", equalTo("INSUFFICIENT_DATA")))
                .andExpect(jsonPath("$.demandTrend.monthlyBorrowCounts.length()", equalTo(6)));
    }

    @Test
    void intelligenceEndpointsAreAdminOnly() throws Exception {
        mockMvc.perform(get("/api/admin/intelligence/overview")
                        .header("Authorization", bearer(studentToken)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/intelligence/demand")
                        .header("Authorization", bearer(librarianToken)))
                .andExpect(status().isForbidden());
    }

    private User saveUser(String name, String roleName) {
        Role role = Role.valueOf(roleName);
        String email = roleName.toLowerCase() + ".intelligence@test.local";
        return userRepository.save(new User(name, email, passwordEncoder.encode("test-password"), null, role));
    }

    private Book saveBook(String title, int totalCopies, int availableCopies) {
        Book book = new Book();
        book.setTitle(title);
        book.setAuthor("Intelligence Test Author");
        book.setIsbn("INTEL-" + (++isbnSequence));
        book.setTotalCopies(totalCopies);
        book.setAvailableCopies(availableCopies);
        return bookRepository.save(book);
    }

    private void saveBorrows(Book book, int count, int daysAgo) {
        saveBorrows(book, count, LocalDate.now().minusDays(daysAgo));
    }

    private void saveBorrows(Book book, int count, LocalDate issueDate) {
        for (int index = 0; index < count; index++) {
            saveBorrow(book, issueDate);
        }
    }

    private void saveBorrow(Book book, LocalDate issueDate) {
        BorrowRecord record = new BorrowRecord(book, testStudent, issueDate, issueDate.plusDays(14));
        record.setStatus(BorrowStatus.ISSUED);
        borrowRecordRepository.save(record);
    }

    private void saveReservation(Book book, LocalDate reservationDate, ReservationStatus status) {
        Reservation reservation = new Reservation(book, testStudent, reservationDate);
        reservation.setStatus(status);
        reservationRepository.save(reservation);
    }

    private JsonNode findBook(JsonNode items, Long bookId) {
        for (JsonNode item : items) {
            JsonNode book = item.has("book") ? item.get("book") : item;
            if (book.get("bookId").asLong() == bookId) {
                return item;
            }
        }
        return null;
    }

    private String bearer(String token) {
        return "Bearer " + token;
    }
}
