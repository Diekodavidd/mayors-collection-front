/* shown if a page crashes, or an old tab asks for a file from before the last update */
export default function Broken() {
  return (
    <main>
      <div className="waiting" role="alert">
        <h1>Something came off the hanger</h1>
        <p>Load the page again and it should be fine.</p>
        <button type="button" className="btn" onClick={() => location.reload()}>Load again</button>
      </div>
    </main>
  );
}
