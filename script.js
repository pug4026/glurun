let chart;

function simulate(bmi, meal, startTime, exerciseType) {
  const time = [];
  const noExercise = [];
  const withExercise = [];

  let intensity = 0.15;
  let exerciseName = "빠른 걷기 30분";

  if (exerciseType === "jog") {
    intensity = 0.30;
    exerciseName = "Zone 2 조깅 40분";
  } else if (exerciseType === "interval") {
    intensity = 0.45;
    exerciseName = "인터벌 러닝 15분";
  }

  for (let t = 0; t <= 120; t += 5) {
    const foodEffect = meal * Math.exp(-Math.pow((t - 30) / 20, 2));
    const baseGlucose = 90 + foodEffect;

    let exerciseEffect = 0;

    if (t >= startTime) {
      exerciseEffect = (30 / bmi) * (t - startTime) * intensity;
    }

    let exerciseGlucose = baseGlucose - exerciseEffect;

    if (exerciseGlucose < 70) {
      exerciseGlucose = 70;
    }

    time.push(t);
    noExercise.push(baseGlucose);
    withExercise.push(exerciseGlucose);
  }

  const maxNoExercise = Math.max(...noExercise);
  const maxWithExercise = Math.max(...withExercise);
  const peakIndex = withExercise.indexOf(maxWithExercise);
  const peakTime = time[peakIndex];

  return {
    time,
    noExercise,
    withExercise,
    maxNoExercise,
    maxWithExercise,
    peakTime,
    exerciseName
  };
}

function analyze() {
  const bmi = Number(document.getElementById("bmi").value);
  const meal = Number(document.getElementById("meal").value);
  const selectedStartTime = Number(document.getElementById("startTime").value);
  const exerciseType = document.getElementById("exerciseType").value;

  if (!bmi || bmi <= 0) {
    alert("BMI를 입력해 주세요.");
    return;
  }

  const startOptions = [0, 15, 30, 45];

  let bestResult = null;
  let bestStartTime = selectedStartTime;

  for (const start of startOptions) {
    const result = simulate(bmi, meal, start, exerciseType);

    if (
      bestResult === null ||
      result.maxWithExercise < bestResult.maxWithExercise
    ) {
      bestResult = result;
      bestStartTime = start;
    }
  }

  const selectedResult = simulate(
    bmi,
    meal,
    selectedStartTime,
    exerciseType
  );

  const reduced =
    bestResult.maxNoExercise - bestResult.maxWithExercise;

  let risk = "정상";
  let riskClass = "safe";

  if (bestResult.maxWithExercise >= 140) {
    risk = "혈당 스파이크 주의";
    riskClass = "warning";
  }

  const healthScore = Math.max(
    0,
    Math.min(100, Math.round(100 - (bestResult.maxWithExercise - 120)))
  );

  document.getElementById("result").innerHTML = `
    <div class="result-grid">
      <div class="result-card">
        <span>위험도</span>
        <strong class="${riskClass}">${risk}</strong>
      </div>

      <div class="result-card">
        <span>Health Score</span>
        <strong>${healthScore}점</strong>
      </div>

      <div class="result-card">
        <span>운동 전 최고 혈당</span>
        <strong>${bestResult.maxNoExercise.toFixed(0)} mg/dL</strong>
      </div>

      <div class="result-card">
        <span>운동 후 최고 혈당</span>
        <strong>${bestResult.maxWithExercise.toFixed(0)} mg/dL</strong>
      </div>
    </div>

    <div class="summary-box">
      <h3>🤖 AI 최적화 추천</h3>
      <p>선택한 운동 시작 시간은 <b>식후 ${selectedStartTime}분</b>입니다.</p>
      <p>앱이 계산한 최적 운동 시작 시간은 <b>식후 ${bestStartTime}분</b>입니다.</p>
      <p>혈당 피크 예상 시간은 <b>식후 ${bestResult.peakTime}분</b>입니다.</p>
      <p>추천 운동은 <b>${bestResult.exerciseName}</b>입니다.</p>
      <p>예상 혈당 감소 효과는 <b>${reduced.toFixed(0)} mg/dL</b>입니다.</p>
    </div>
  `;

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(document.getElementById("glucoseChart"), {
    type: "line",
    data: {
      labels: bestResult.time,
      datasets: [
        {
          label: "운동 전 예상 혈당",
          data: bestResult.noExercise,
          tension: 0.35
        },
        {
          label: "AI 추천 운동 후 예상 혈당",
          data: bestResult.withExercise,
          tension: 0.35
        },
        {
          label: "사용자 선택 운동 후 예상 혈당",
          data: selectedResult.withExercise,
          tension: 0.35,
          borderDash: [6, 6]
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "AI 최적 운동 시작 시간 기반 혈당 시뮬레이션"
        }
      }
    }
  });
}