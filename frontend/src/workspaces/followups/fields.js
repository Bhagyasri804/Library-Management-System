export const fields = [
  {
    "key": "recordId",
    "label": "Loan",
    "record": true,
    "required": true
  },
  {
    "key": "date",
    "label": "Follow-up date",
    "required": true,
    "type": "date"
  },
  {
    "key": "channel",
    "label": "Contact method",
    "required": true,
    "options": [
      "Email",
      "Phone",
      "In person"
    ]
  },
  {
    "key": "notes",
    "label": "Follow-up notes",
    "required": false,
    "type": "textarea"
  },
  {
    "key": "status",
    "label": "Status",
    "required": true,
    "options": [
      "Open",
      "Contacted",
      "Resolved"
    ]
  }
];
export const initial = {
  "recordId": "",
  "date": "",
  "channel": "",
  "notes": "",
  "status": "Open"
};
