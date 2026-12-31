"use client";

import { giveKind, giveName } from "../_landing/lead-form";

/** The label on the cover. What they write on it is already filled in when they reach the form. */
export function Label() {
  return (
    <form
      className="cv-label"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        giveName(String(data.get("who") ?? ""));
        giveKind(String(data.get("as") ?? "teacher"));
        document.getElementById("register")?.scrollIntoView();
      }}
    >
      <label>
        <span>Name</span>
        <input name="who" type="text" maxLength={100} autoComplete="name" placeholder="Write your name" />
      </label>
      <label>
        <span>I am</span>
        <select name="as" defaultValue="teacher">
          <option value="teacher">a teacher</option>
          <option value="school">leading a school</option>
          <option value="institution">a sponsor or partner</option>
        </select>
      </label>
      <button type="submit" className="ld-btn">
        Open the book
      </button>
    </form>
  );
}
