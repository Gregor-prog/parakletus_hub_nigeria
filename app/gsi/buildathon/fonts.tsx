/** The Buildathon pages keep the fonts they were designed with; the new pages don't load them. */
export function BuildathonFonts() {
  return (
    <link
      rel="stylesheet"
      precedence="default"
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
    />
  );
}
