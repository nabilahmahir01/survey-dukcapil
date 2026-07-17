// ======================================
// Evaluasi Dukcapil
// script.js
// ======================================

// Section aktif
let currentSection = 0;

// Menyimpan semua jawaban
let answers = {};

// ======================================
// Render Survey
// ======================================
function renderSurvey() {

    const section = survey[currentSection];

    // ==========================
    // Progress Bar
    // ==========================
    let progressHTML = "";

    survey.forEach((item, index) => {

        progressHTML += `
            <span class="progress-step ${index === currentSection ? "active-step" : ""}">
                ${index + 1}. ${item.title}
            </span>
        `;

    });

    document.getElementById("progressBar").innerHTML = progressHTML;

    // ==========================
    // Pertanyaan
    // ==========================

    let html = `
        <div class="card p-4 shadow-sm rounded-4">

            <h2 class="mb-4">
                ${section.title}
            </h2>
    `;

    section.questions.forEach((question, index) => {

        html += `

            <div class="mb-5">

                <h5 class="fw-bold">
                    ${index + 1}. ${question}
                </h5>

                <div class="scale-group mt-3">

                    ${createScale(index)}

                </div>

                <hr>

            </div>

        `;

    });

    html += `</div>`;

    document.getElementById("surveyContainer").innerHTML = html;

    // ==========================
    // Ubah tombol Next menjadi Submit
    // ==========================

    const nextBtn = document.getElementById("nextBtn");

    if(currentSection === survey.length - 1){

        nextBtn.textContent = "Submit";

    }else{

        nextBtn.textContent = "Next";

    }

}

// ======================================
// Membuat pilihan nilai
// ======================================

function createScale(questionIndex){

    const labels = [

        "Tidak Dilaksanakan",

        "Sangat Tidak Setuju",

        "Tidak Setuju",

        "Netral",

        "Setuju",

        "Sangat Setuju"

    ];

    let html = "";

    labels.forEach((label, score)=>{

        const key = `${currentSection}_${questionIndex}`;

        const checked = answers[key] == score ? "checked" : "";

        html += `

            <div class="score-box">

                <input

                    type="radio"

                    id="q${currentSection}_${questionIndex}_${score}"

                    name="q${currentSection}_${questionIndex}"

                    value="${score}"

                    ${checked}

                    onchange="saveAnswer(${currentSection},${questionIndex},${score})"

                    hidden>

                <label

                    class="score-label"

                    for="q${currentSection}_${questionIndex}_${score}">

                    <div class="score-number">

                        ${score}

                    </div>

                    <div class="score-text">

                        ${label}

                    </div>

                </label>

            </div>

        `;

    });

    return html;

}

// ======================================
// Simpan Jawaban
// ======================================

function saveAnswer(section, question, value){

    const key = `${section}_${question}`;

    answers[key] = value;

}

// ======================================
// Validasi
// ======================================

function validateSection(){

    const section = survey[currentSection];

    for(let i=0;i<section.questions.length;i++){

        const key = `${currentSection}_${i}`;

        if(answers[key] === undefined){

            alert("Silakan jawab seluruh pertanyaan sebelum melanjutkan.");

            return false;

        }

    }

    return true;

}

// ======================================
// Halaman Terima Kasih
// ======================================

function showThankYou(){

    document.getElementById("progressBar").innerHTML = "";

    document.getElementById("surveyContainer").innerHTML = `

        <div class="card p-5 text-center">

            <h1 class="display-1">🎉</h1>

            <h2>Terima Kasih</h2>

            <p class="mt-3">

                Terima kasih telah mengisi survei kepuasan masyarakat.

            </p>

            <p>

                Masukan Anda sangat berarti untuk meningkatkan kualitas pelayanan kami.

            </p>

        </div>

    `;

    document.getElementById("nextBtn").style.display = "none";

    document.getElementById("prevBtn").style.display = "none";

}

// ======================================
// Tombol Next
// ======================================

document.getElementById("nextBtn").addEventListener("click", ()=>{

    if(!validateSection()) return;

    if(currentSection < survey.length - 1){

        currentSection++;

        renderSurvey();

    }else{

       submitSurvey();

}

});

// ======================================
// Tombol Previous
// ======================================

document.getElementById("prevBtn").addEventListener("click", ()=>{

    if(currentSection > 0){

        currentSection--;

        renderSurvey();

    }

});

// ======================================
// Jalankan Pertama Kali
// ======================================
// ==============================
// ==============================
// Submit ke Supabase
// ==============================
async function submitSurvey() {

    const { data, error } = await supabaseClient
        .from("survey_results")
        .insert([
            {
                answers: answers
            }
        ]);

    if (error) {
        console.error(error);
        alert("Gagal menyimpan data!");
        return;
    }

    console.log("Berhasil disimpan!", data);

    showThankYou();

}
// ==============================
renderSurvey();