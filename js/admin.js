let surveyData = [];
let sectionChart = null;
function getKategori(ikm){

    if(ikm >= 88.31){
        return "Sangat Baik";
    }

    if(ikm >= 76.61){
        return "Baik";
    }

    if(ikm >= 65){
        return "Kurang Baik";
    }

    return "Tidak Baik";

}
function getBadge(nilai){

    switch(Number(nilai)){

        case 0:
            return `<span class="badge bg-secondary">0 - Tidak Dilaksanakan</span>`;

        case 1:
            return `<span class="badge bg-danger">1 - Sangat Tidak Setuju</span>`;

        case 2:
            return `<span class="badge bg-warning text-dark">2 - Tidak Setuju</span>`;

        case 3:
            return `<span class="badge bg-info text-dark">3 - Netral</span>`;

        case 4:
            return `<span class="badge bg-primary">4 - Setuju</span>`;

        case 5:
            return `<span class="badge bg-success">5 - Sangat Setuju</span>`;

        default:
            return `<span class="badge bg-light text-dark">Belum Dijawab</span>`;

    }

}

async function loadSurvey() {

    const { data, error } = await supabaseClient
        .from("survey_results")
        .select("*")
        .order("id", { ascending: false });

    if (error) {

        console.error(error);

        return;

    }

    surveyData = data;

    // =============================
    // Hitung Statistik
    // =============================

    let totalScore = 0;
    let totalJawaban = 0;

    data.forEach(item => {

        Object.values(item.answers).forEach(nilai => {

            totalScore += nilai;
            totalJawaban++;

        });

    });

    const average =
        totalJawaban === 0
        ? 0
        : totalScore / totalJawaban;

    const ikm = average * 20;
// ===========================
// Statistik per Section
// ===========================

const sectionTotals = {};
const sectionCounts = {};

data.forEach(item => {

    Object.entries(item.answers).forEach(([key, value]) => {

        const section = key.split("_")[0];

        if(!sectionTotals[section]){

            sectionTotals[section] = 0;
            sectionCounts[section] = 0;

        }

        sectionTotals[section] += value;
        sectionCounts[section]++;

    });

});
const labels = survey.map(item => item.title);

const averages = labels.map((item, index) => {

    if (!sectionCounts[index]) {
        return 0;
    }

    return (
        sectionTotals[index] /
        sectionCounts[index]
    ).toFixed(2);

});

// ==========================
// Buat Chart
// ==========================

// ==========================
// Buat Chart
// ==========================

const ctx = document.getElementById("sectionChart");

// Hapus chart lama jika sudah ada
if (sectionChart) {
    sectionChart.destroy();
}

sectionChart = new Chart(ctx, {

    type: "bar",

    data: {

        labels: labels,

        datasets: [{

            label: "Rata-rata Nilai",

            data: averages,

            backgroundColor: [
                "#0d6efd",
                "#198754",
                "#ffc107",
                "#dc3545",
                "#6f42c1"
            ],

            borderRadius: 10

        }]

    },

    options: {

        responsive: true,

        plugins: {

            legend: {
                display: false
            }

        },

        scales: {

            y: {

                beginAtZero: true,
                max: 5

            }

        }

    }

});
    document.getElementById("averageScore").textContent = average.toFixed(2);
    document.getElementById("ikmScore").textContent = ikm.toFixed(2);
    document.getElementById("kategori").textContent = getKategori(ikm);

    // =============================
    // Isi Tabel
    // =============================

    let html = "";

    data.forEach(item => {

        html += `
            <tr>
                <td>${item.id}</td>
                <td>${new Date(item.created_at).toLocaleString("id-ID")}</td>
                <td>

<button
class="btn btn-primary btn-sm"

onclick="showDetail(${item.id})">

Lihat

</button>

</td>
            </tr>
        `;

    });

    document.getElementById("surveyTable").innerHTML = html;

}

// ==============================
// Detail Responden
// ==============================
function showDetail(id) {

    const item = surveyData.find(x => x.id === id);

    let html = "";

    const icons = [
        "bi-file-earmark-text",
        "bi-person-check",
        "bi-building",
        "bi-globe",
        "bi-chat-dots"
    ];

    // Info responden
    html += `
        <div class="alert alert-light">
            <b>ID :</b> ${item.id}<br>
            <b>Tanggal :</b>
            ${new Date(item.created_at).toLocaleString("id-ID")}
        </div>
    `;

    survey.forEach((section, sectionIndex) => {

        html += `
            <h4 class="mt-4 text-primary">
                <i class="bi ${icons[sectionIndex]} me-2"></i>
                ${section.title}
            </h4>
        `;

        section.questions.forEach((question, questionIndex) => {

            const key = `${sectionIndex}_${questionIndex}`;
            const nilai = item.answers[key];

            html += `
                <div class="card mb-3">

                    <div class="card-body">

                        <strong>
                            ${questionIndex + 1}. ${question}
                        </strong>

                        <br><br>

                        ${getBadge(nilai)}

                    </div>

                </div>
            `;

        });

    });

    document.getElementById("detailBody").innerHTML = html;

    const modal = new bootstrap.Modal(
        document.getElementById("detailModal")
    );

    modal.show();

}
loadSurvey();
function exportExcel(){

    console.log("Export dimulai");
    const rows = [];

    surveyData.forEach(item => {

    console.log(item);

    const row = {

            ID: item.id,

            Tanggal: new Date(item.created_at)
                .toLocaleString("id-ID")

        };

        survey.forEach((section, sectionIndex) => {

            section.questions.forEach((question, questionIndex) => {

                const key = `${sectionIndex}_${questionIndex}`;

                row[question] = item.answers[key];

            });

        });

        // Hitung rata-rata
        let total = 0;
        let jumlah = 0;

        Object.values(item.answers).forEach(nilai => {

            total += nilai;
            jumlah++;

        });

        const average = total / jumlah;
        const ikm = average * 20;

        row["Rata-rata"] = average.toFixed(2);
        row["IKM"] = ikm.toFixed(2);
        row["Kategori"] = getKategori(ikm);

        rows.push(row);

    });

    const worksheet = XLSX.utils.json_to_sheet(rows);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Hasil Survey"
    );

    XLSX.writeFile(
        workbook,
        "Survey_Dukcapil.xlsx"
    );

}