# Bulk import & exports

## Importing from a spreadsheet
Open **Admin → Settings → Import**. You can import **Volunteers** or **Families** from a CSV file (in Excel or Google Sheets, choose *Save as / Download → CSV*).

1. Choose the **Volunteers** or **Families** tab.
2. Download the template on that tab. It contains the exact column headings and one example row.
3. Fill in your rows under the headings. Keep the heading row as it is.
4. Select the upload area, or drag your file onto it. Only `.csv` files are accepted.
5. Read the result: how many were **imported**, how many were **skipped (already exist)**, and any **errors** with the reason for each row.

Records that already exist are skipped, so it is safe to fix the error rows and upload the same file again.

### Volunteers file
| Column | Required | Notes |
|---|---|---|
| `email` | Yes | Rows without an email are rejected. An email that already has an account is skipped. |
| `full_name` | No | The person's name. |
| `team` | No | Must match an existing team name exactly, for example `Worship`. Unknown names are ignored. |
| `role` | No | Defaults to `member`. |

**Important:** each new volunteer row sends that person an invitation email straight away. Check the list before uploading.

### Families file
| Column | Required | Notes |
|---|---|---|
| `family_name` | Yes | For example `Smith Family`. |
| `parent1_name` | Yes | |
| `parent1_phone` | No | Used to spot a family that already exists; a matching phone is skipped. |
| `parent2_name`, `parent2_phone` | No | |
| `children` | No | One entry per child: name, date of birth (`YYYY-MM-DD`) and group, separated by a vertical bar. Separate several children with a semicolon. See the example below. |

Example for two children: `Emma Smith|2015-06-12|elementary; Noah Smith|2018-03-02|preschool`

Always include each child's date of birth. Children's check-in places a child in a class by age on the day, so a missing birth date will stop that child from being checked in until it is added. See [Registering & updating a family](/help/kids-family).

### Tips
- If a value contains a comma, wrap it in double quotes.
- Import a few rows first to confirm the result looks right, then upload the rest.
- Imports add new records only. To change someone who already exists, edit them in the Directory or Children's Ministry.

## Exporting data
Exports download a CSV file to your device that opens in Excel or Google Sheets.

| What | Where | Contains |
|---|---|---|
| Volunteers | **Admin → Teams → Volunteers → Export CSV** | Name, email, teams, roles, date joined |
| Weekly attendance | **Admin → Directory → Attendance → Export** | Volunteers and members for the selected week, with status and whether it was self-reported |
| Follow-ups | The follow-up list → **Export** | Type, status, priority, contact, email, phone, assignee, due date, notes |
| Legacy outreach archive | **Events → legacy archive** | **Download CSV** for the table shown, or **Download full backup** for everything |

Exporting never sends messages or changes any record.

## Handle exported files with care
Exports contain personal details such as names, phone numbers and emails. Keep them on church-managed devices, share them only with people who need them for ministry, and delete copies you no longer need.
