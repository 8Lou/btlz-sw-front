export function headerWithBreak(before: string, after: string) {
  const HeaderWithBreak = () => (
    <>
      {before}
      <br />
      {after}
    </>
  );

  HeaderWithBreak.displayName = `HeaderBr(${before}|${after})`;

  return HeaderWithBreak;
}
