export const fields = [
  {
    "key": "recordId",
    "label": "Member",
    "record": true,
    "required": true
  },
  {
    "key": "category",
    "label": "Review reason",
    "required": true,
    "options": [
      "Contact correction",
      "Account status",
      "Duplicate review"
    ]
  },
  {
    "key": "date",
    "label": "Review deadline",
    "required": true,
    "type": "date"
  },
  {
    "key": "notes",
    "label": "Review notes",
    "required": false,
    "type": "textarea"
  },
  {
    "key": "status",
    "label": "Status",
    "required": true,
    "options": [
      "Open",
      "In review",
      "Completed"
    ]
  }
];
export const initial = {
  "recordId": "",
  "category": "",
  "date": "",
  "notes": "",
  "status": "Open"
};
