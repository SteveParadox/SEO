import { CopyButton } from "@/components/copy-button";

export const javaOrderSample = String.raw`class OrderCheck {
    record Order(int total) {}

    static String response(Order order) {
        return "{\"total\":" + order.total() + "}";
    }

    public static void main(String[] args) {
        String actual = response(new Order(1250));
        if (!actual.equals("{\"total\":1250}")) {
            throw new AssertionError(actual);
        }
        System.out.println(actual);
    }
}`;

export function EditorTrial() {
  return (
    <section className="mt-6 rounded-xl border p-4 text-sm leading-6 sm:p-5">
      <h2 className="text-lg font-semibold">Try the same Java refactor in all three editors</h2>
      <p className="mt-2">
        Save this as <code>OrderCheck.java</code> in an empty folder. With JDK 17 or later, run{" "}
        <code>java OrderCheck.java</code>. You should see <code>{'{"total":1250}'}</code>.
      </p>
      <details className="mt-3">
        <summary className="cursor-pointer font-semibold text-[#1748dd]">Show the starter file</summary>
        <pre className="my-3 overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-5 text-slate-100">
          <code>{javaOrderSample}</code>
        </pre>
        <CopyButton text={javaOrderSample} label="Copy Java file" />
      </details>
      <p className="mt-3">
        Give each editor a fresh copy. Rename the record field to <code>totalCents</code> and add a test for a free order.
        Keep the original test intact. It catches a common mistake when a rename also changes the key that customers read.
      </p>
      <p className="mt-2 text-muted-foreground">
        Check the zero case by temporarily returning an empty object for free orders.
        If the new test still passes, it missed the bug. Undo that change before scoring the editor.
      </p>
    </section>
  );
}
