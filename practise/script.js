document.addEventListener("DOMContentLoaded", function () {
  const searchButton = document.getElementById("search-btn");
  const usernameInput = document.getElementById("user-input");
  const statsContainer = document.querySelector(".stats-container");
  const easyProgressCircle = document.querySelector(".easy-progress");
  const mediumProgressCircle = document.querySelector(".medium-progress");
  const hardProgressCircle = document.querySelector(".hard-progress");
  const easyLabel = document.getElementById("easy-label");
  const mediumLabel = document.getElementById("medium-label");
  const hardLabel = document.getElementById("hard-label");
  const cardStatsContainer = document.querySelector(".stats-cards");

  function validateUserName(username) {
    if (username.trim() === "") {
      alert("username should not be empty");
      return false;
    }

    const regex = /^[a-zA-Z0-9_-]{1,15}$/;
    const isMatching = regex.test(username);
    if (!isMatching) {
      alert("Invalid username");
    }
    return isMatching;
  }

  async function fetchUserDetails(username) {
    const statsURL = `https://leetcode-stats-api.herokuapp.com/${username}`;
    const submissionsURL = `https://alfa-leetcode-api.onrender.com/${username}/submission`;

    try {
      searchButton.textContent = "Searching...";

      statsContainer.classList.add("hidden");

      searchButton.disabled = true;

      const [statsRes, subsRes] = await Promise.all([
        fetch(statsURL),
        fetch(submissionsURL),
      ]);

      if (!statsRes.ok || !subsRes.ok) {
        throw new Error("Failed to fetch user data");
      }

      const parsedData = await statsRes.json();
      const submissionsData = await subsRes.json();
      statsContainer.classList.remove("hidden");
      console.log("Stats:", parsedData);
      console.log("Submissions:", submissionsData);

      displayUserData(parsedData);
      displayUserSubmissionData(parsedData);
    } catch (error) {
      console.error(error);
      statsContainer.innerHTML = `<p>No data found</p>`;
    } finally {
      searchButton.textContent = "Search";
      searchButton.disabled = false;
    }
  }

  const statusText = document.getElementById("status");

  function displayUserData(parsedData) {
    const totalEasyQues = parsedData.totalEasy;
    const totalMediumQues = parsedData.totalMedium;
    const totalHardQues = parsedData.totalHard;
    const solvedEasyQues = parsedData.easySolved;
    const solvedMediumQues = parsedData.mediumSolved;
    const solvedHardQues = parsedData.hardSolved;

    updateProgress(
      solvedEasyQues,
      totalEasyQues,
      easyLabel,
      easyProgressCircle
    );

    updateProgress(
      solvedHardQues,
      totalHardQues,
      hardLabel,
      hardProgressCircle
    );

    updateProgress(
      solvedMediumQues,
      totalMediumQues,
      mediumLabel,
      mediumProgressCircle
    );
  }

  function displayUserSubmissionData(parsedData) {
    const totalSolved = parsedData.totalSolved;
    const totalQuestions = parsedData.totalQuestions;

    const cardsData = [
      { label: "Total Solved", value: totalSolved },
      { label: "Total Questions", value: totalQuestions },
    ];

    cardStatsContainer.innerHTML = cardsData
      .map(
        (data) => `
        <div class="card">
          <h4>${data.label}</h4>
          <p>${data.value}</p>
        </div>
      `
      )
      .join("");
  }

  function updateProgress(solved, total, label, circle) {
    const progressDegree = (solved / total) * 100;
    circle.style.setProperty("--progress-degree", `${progressDegree}%`);
    label.textContent = `${solved}/${total}`;
  }

  searchButton.addEventListener("click", function () {
    const username = usernameInput.value;
    console.log("logging username", username);
    if (validateUserName(username)) {
      fetchUserDetails(username);
    }
  });
});
