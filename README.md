# German level test

A free website that estimates a learner's German level from A1 to C1, by Abdullah Omran.

- **Grammatik**: 40 questions, 25 points, drawn at random from 100
- **Lesen**: 5 texts, 25 points
- **Hören**: 25 recordings, 25 points
- **Sprechen**: 5 speaking tasks for practice, without points

The result is an estimate, not an official certificate.

The site is one page, `index.html`, plus the recordings in `real/`. Open it through a web server, or publish it with GitHub Pages from the `main` branch.

## One test per browser

A finished or started test is remembered in the browser, so it can be taken once. When `MAIL` is set (see below), each email address can also start the test only once, on any device. The email is optional. The address is not verified, so a second address still gets a second test.

## Results by email

`email/Code.gs` is a Google Apps Script that lets each address start once and sends the result to it. After deploying it as a web app, put its address in `MAIL` in `index.html`. While `MAIL` is empty, the result page opens the person's own email app.

## Credits

The voice in Hören is Thorsten Müller, from the [Thorsten-Voice dataset 2021.02](https://doi.org/10.5281/zenodo.5525342) (CC0).
