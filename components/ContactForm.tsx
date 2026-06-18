"use client";

import { useState } from "react";

export default function ContactForm() {
  const [message, setMessage] = useState("");

  return (
    <form
      className="contact-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        const name = String(formData.get("name") ?? "").trim();
        const email = String(formData.get("email") ?? "").trim();
        const body = String(formData.get("message") ?? "").trim();

        if (!name) {
          setMessage("名前を入力してください。");
          return;
        }

        if (!email) {
          setMessage("メールアドレスを入力してください。");
          return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setMessage("メールアドレスの形式を確認してください。");
          return;
        }

        if (!body) {
          setMessage("メッセージを入力してください。");
          return;
        }

        setMessage("お問い合わせありがとうございます。内容を確認しました。");
        form.reset();
      }}
    >
      <label htmlFor="name">
        名前
        <input id="name" name="name" type="text" autoComplete="name" />
      </label>
      <label htmlFor="email">
        メールアドレス
        <input id="email" name="email" type="email" autoComplete="email" />
      </label>
      <label htmlFor="message">
        メッセージ
        <textarea id="message" name="message" rows={6} />
      </label>
      <button className="button primary" type="submit">
        送信する
      </button>
      <p className="form-message" role="alert" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
