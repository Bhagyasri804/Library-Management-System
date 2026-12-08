export const fields = [
  {
    "key": "recordId",
    "label": "Reservation",
    "record": true,
    "required": true
  },
  {
    "key": "date",
    "label": "Reminder date",
    "required": true,
    "type": "date"
  },
  {
    "key": "alternative",
    "label": "Alternative book",
    "required": false,
    "type": "text"
  },
  {
    "key": "notes",
    "label": "Pickup notes",
    "required": false,
    "type": "textarea"
  },
  {
    "key": "status",
    "label": "Status",
    "required": true,
    "options": [
      "Waiting",
      "Ready to check",
      "Completed"
    ]
  }
];
export const initial = {
  "recordId": "",
  "date": "",
  "alternative": "",
  "notes": "",
  "status": "Waiting"
};
