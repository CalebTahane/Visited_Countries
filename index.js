import express from "express";
import bodyParser from "body-parser";
import pg from 'pg'

const app = express();
const port = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "world",
  password: "alpha",
  port: "5432"
})

await db.connect()
console.log("Connected to Postgres")

async function checkVisited () {
  const result =  await db.query("SELECT country_code FROM  visited_countries")

  let countries= []

  result.rows.forEach((country) => {
    countries.push(country.country_code)
  })

  return  countries
}

app.get("/", async (req, res) => {
  //Write your code here.
  const countries = await checkVisited()
  res.render("index.ejs", {countries: countries, total: countries.length })
});

//Adding a country to the Travel Tracker
app.post("/add", async (req, res) => {
  const input = req.body["country"]

  const formattedCountry = input.charAt(0).toUpperCase() + input.slice(1).toLowerCase()
  try {
    const result = await db.query("SELECT country_code FROM countries WHERE country_name ILIKE $1", [`%${formattedCountry}%`])
    
    const data = result.rows[0]
    const countryCode = data.country_code
    
    try {
      await db.query("INSERT INTO visited_countries (country_code) VALUES ($1)", [countryCode])
      res.redirect("/")
    } catch (err) {
      console.log (err)
      const countries = await checkVisited()

      res.render("index.ejs", {
        countries:  countries,
        total: countries.length,
        error: "Country has already been added, try again.",
      })
    }
  } catch(err) {
    console.log(err)

    const countries = await checkVisited()

    res.render("index.ejs", {
      countries: countries,
      total: countries.length,
      error: "Country name does not exit, try again."
    })
  }  
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
