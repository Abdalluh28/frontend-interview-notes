const faqContainer = document.getElementById("faq");
const KEY = "faqs";
const initial = () => {
    const faqs = [
        { id: 1, q: "How long is delivery?", a: "1–3 days." },
        { id: 2, q: "Can I return items?", a: "Yes, within 14 days." },
    ];
    localStorage.setItem(KEY, JSON.stringify(faqs));
};
initial();
const getFaqs = () => {
    try {
        const faqs = JSON.parse(localStorage.getItem(KEY));
        return Array.isArray(faqs) ? faqs : [];
    } catch (error) {
        return [];
    }
};
const renderFaqs = () => {
    const faqs = getFaqs();
    faqs.forEach((faq) => {
        const div = document.createElement("div");
        div.dataset.id = faq.id;
        div.classList.add("faq");
        const question = document.createElement("span");
        const answer = document.createElement("span");

        question.textContent = faq.q;
        question.classList.add("question");

        answer.textContent = faq.a;
        answer.classList.add("answer");
        answer.classList.add("hidden");

        div.append(question, answer);
        faqContainer.append(div);
    });
};
renderFaqs();

const update = (faqEle) => {
    const id = faqEle.dataset.id;
    faqContainer.querySelectorAll(".faq").forEach((faq) => {
        if (faq.dataset.id === id) {
            faq.querySelector(".answer").classList.toggle("hidden", false);
        } else {
            faq.querySelector(".answer").classList.toggle("hidden", true);
        }
    });
};

faqContainer.addEventListener("click", (e) => {
    const faq = e.target.closest("[data-id]");
    if (!faq || !faqContainer.contains(faq)) return;
    update(faq);
});
