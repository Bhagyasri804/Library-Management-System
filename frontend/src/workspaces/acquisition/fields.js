export const fields = [
  {
    "key": "recordId",
    "label": "Book",
    "record": true,
    "required": true
  },
  {
    "key": "copies",
    "label": "Copies requested",
    "required": true,
    "type": "number",
    "min": 1,
    "max": 1000
  },
  {
    "key": "unitCost",
    "label": "Unit cost (INR)",
    "required": true,
    "type": "number",
    "min": 0,
    "max": 100000
  },
  {
    "key": "reason",
    "label": "Purchase justification",
    "required": true,
    "type": "textarea"
  },
  {
    "key": "status",
    "label": "Status",
    "required": true,
    "options": [
      "Proposed",
      "Approved locally",
      "Deferred"
    ]
  }
];
export const initial = {
  "recordId": "",
  "copies": "",
  "unitCost": "",
  "reason": "",
  "status": "Proposed"
};
