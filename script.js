const form = document.getElementById("survey-form");

const message = document.getElementById("message");

const submitButton = document.getElementById("submit-button");

const originalButtonHTML = submitButton.innerHTML;


// Browserprüfung

function pruefeImBrowser() {

    const fehler = {};

    const name = form.elements.name;
    const vorname = form.elements.vorname;
    const mail = form.elements.mail;

    const marke = form.querySelector('input[name="marke"]:checked');

    const bewertung = form.querySelector('input[name="bewertung"]:checked');


    if (!name.value.trim()) {
        fehler.name = "Bitte gib deinen Namen ein.";
    }

    else if (name.value.trim().length > 100) {
        fehler.name = "Der Name darf höchstens 100 Zeichen lang sein.";
    }


    if (!vorname.value.trim()) {
        fehler.vorname = "Bitte gib deinen Vornamen ein.";
    }

    else if (vorname.value.trim().length > 100) {
        fehler.vorname = "Der Vorname darf höchstens 100 Zeichen lang sein.";
    }


    if (!marke) {
        fehler.marke = "Bitte wähle eine Fussballschuh-Marke aus.";
    }


    if (!bewertung) {
        fehler.bewertung = "Bitte vergib 1 bis 5 Sterne.";
    }


    if (mail.value.trim() && !mail.checkValidity()) {
        fehler.mail = "Bitte gib eine gültige E-Mail-Adresse ein.";
    }


    return fehler;

}


// Markierungen entfernen

function entferneMarkierungen() {

    form.querySelectorAll("[aria-invalid='true']").forEach(element => {

        element.removeAttribute("aria-invalid");

    });

}


// Fehlerhafte Felder markieren

function markiere(feld) {

    const gruppen = {

        marke: "#brand-group",

        bewertung: "#rating-group"

    };


    const element = gruppen[feld]

        ? form.querySelector(gruppen[feld])

        : form.elements[feld];


    element?.setAttribute("aria-invalid", "true");

}


// Fehlermeldungen anzeigen

function zeigeFehler(fehler, titel = "Bitte prüfe deine Angaben:") {

    message.replaceChildren();

    message.className = "message message--error";


    const ueberschrift = document.createElement("p");

    ueberschrift.textContent = titel;

    message.append(ueberschrift);


    const liste = document.createElement("ul");


    for (const [feld, text] of Object.entries(fehler)) {

        const punkt = document.createElement("li");

        punkt.textContent = text;

        liste.append(punkt);

        markiere(feld);

    }


    message.append(liste);

    message.focus();

    message.scrollIntoView({

        behavior: "smooth",

        block: "center"

    });

}


// Erfolgsnachricht

function zeigeErfolg(text) {

    message.replaceChildren();

    message.className = "message message--success";

    message.textContent = text;

    message.focus();

    message.scrollIntoView({

        behavior: "smooth",

        block: "center"

    });

}


// Fehler beim Korrigieren entfernen

form.addEventListener("input", event => {

    event.target.removeAttribute("aria-invalid");


    if (event.target.name === "marke") {

        form.querySelector("#brand-group").removeAttribute("aria-invalid");

    }


    if (event.target.name === "bewertung") {

        form.querySelector("#rating-group").removeAttribute("aria-invalid");

    }

});


form.addEventListener("change", event => {

    if (event.target.name === "marke") {

        form.querySelector("#brand-group").removeAttribute("aria-invalid");

    }


    if (event.target.name === "bewertung") {

        form.querySelector("#rating-group").removeAttribute("aria-invalid");

    }

});


// Formular absenden

form.addEventListener("submit", async event => {

    event.preventDefault();


    entferneMarkierungen();

    message.replaceChildren();

    message.className = "message";


    // Browserprüfung

    const fehlerBrowser = pruefeImBrowser();


    if (Object.keys(fehlerBrowser).length > 0) {

        zeigeFehler(fehlerBrowser);

        return;

    }


    // Button deaktivieren

    submitButton.disabled = true;

    submitButton.textContent = "Wird gesendet …";


    try {

        const antwort = await fetch(form.action, {

            method: "POST",

            body: new FormData(form),

            headers: {
                "Accept": "application/json"
            }

        });


        const daten = await antwort.json();


        if (!antwort.ok || daten.ok === false) {

            if (daten.fehler) {

                zeigeFehler(
                    daten.fehler,
                    daten.meldung || "Bitte prüfe deine Angaben:"
                );

            }

            else {

                zeigeFehler({

                    server: daten.meldung || "Die Anfrage konnte nicht verarbeitet werden."

                });

            }

            return;

        }


        zeigeErfolg(

            daten.meldung || "Vielen Dank! Deine Umfrage wurde gespeichert."

        );


        form.reset();

        entferneMarkierungen();


    }

    catch (error) {

        zeigeFehler({

            server: "Der Server ist momentan nicht erreichbar. Bitte versuche es später nochmals."

        });

    }

    finally {

        submitButton.disabled = false;

        submitButton.innerHTML = originalButtonHTML;

    }

});