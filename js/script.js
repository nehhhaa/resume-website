
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("contactForm");

    if (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();

            document.getElementById("message").innerText =
                "Thank you! Your message has been submitted successfully.";

            form.reset();
        });
    }

});
