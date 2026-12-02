const SUPABASE_URL = "https://eecpagkdehjkcuztdpyd.supabase.co";

// 把这里替换成你自己的 Publishable key
const SUPABASE_KEY = "sb_publishable_wz_TWapdjOvHrjp3-7FyQg_2xjUyw2K";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY,
  {
    auth: {
      storageKey: "zhufuyu-independent-auth"
    }
  }
);


const form = document.getElementById("wishForm");
const nickname = document.getElementById("nickname");
const message = document.getElementById("message");
const count = document.getElementById("count");
const successMessage = document.getElementById("successMessage");
const submitBtn = document.getElementById("submitBtn");

// 祝福字数统计
message.addEventListener("input", () => {
  count.textContent = message.value.length;
});

// 提交祝福
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const wishText = message.value.trim();

  if (!wishText) {
    alert("请先写下你的生日祝福！");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "正在送出 ✧";

  const { error } = await db
    .from("wishes")
    .insert({
      nickname: nickname.value.trim() || "匿名",
      message: wishText,
      status: "pending"
    });

  if (error) {
    console.error(error);
    alert("提交失败：" + error.message);
    submitBtn.disabled = false;
    submitBtn.innerHTML = '送出我的祝福 <span>✧</span>';
    return;
  }

  form.classList.add("hidden");
  successMessage.classList.remove("hidden");
});
