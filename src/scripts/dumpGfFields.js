require("dotenv").config();
const axios = require("axios");
const fs = require("fs");
const path = require("path");

const gf = axios.create({
  baseURL: process.env.GF_BASE_URL,
  auth: {
    username: process.env.WP_USERNAME,
    password: process.env.WP_APP_PASSWORD,
  },
});

async function main() {
  const { data: formIndex } = await gf.get("/forms");
  const formIds = Object.keys(formIndex);

  const rows = [["form_id", "form_title", "field_id", "field_type", "label", "sub_input_id", "sub_input_label"]];

  for (const id of formIds) {
    const { data: form } = await gf.get(`/forms/${id}`);
    for (const field of form.fields ?? []) {
      if (field.inputs) {
        for (const input of field.inputs) {
          rows.push([form.id, form.title, field.id, field.type, field.label, input.id, input.label]);
        }
      } else {
        rows.push([form.id, form.title, field.id, field.type, field.label, "", ""]);
      }
    }
  }

  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  console.log(csv);

  const outPath = path.resolve(__dirname, "../../gf-fields.csv");
  fs.writeFileSync(outPath, csv);
  console.log(`\nWrote field dump to ${outPath}`);
}

main().catch((err) => {
  console.error(err.response?.data ?? err.message);
  process.exit(1);
});
