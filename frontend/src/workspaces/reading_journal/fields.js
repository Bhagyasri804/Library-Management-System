export const fields = [
  {
    "key": "recordId",
    "label": "Borrowed book",
    "record": true,
    "required": true
  },
  {
    "key": "pages",
    "label": "Pages read",
    "required": true,
    "type": "number",
    "min": 0,
    "max": 100000
  },
  {
    "key": "rating",
    "label": "Rating",
    "required": true,
    "options": [
      "1",
      "2",
      "3",
      "4",
      "5"
    ]
  },
  {
    "key": "notes",
    "label": "Reading reflection",
    "required": false,
    "type": "textarea"
  },
  {
    "key": "status",
    "label": "Status",
    "required": true,
    "options": [
      "Reading",
      "Finished",
      "Paused"
    ]
  }
];
export const initial = {
  "recordId": "",
  "pages": "",
  "rating": "",
  "notes": "",
  "status": "Reading"
};
