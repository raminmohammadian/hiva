export function EditorialContent({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/).filter((block) => block.trim().length > 0);

  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        if (block.startsWith("## ")) {
          return (
            <h2 key={index} className="type-h3 pt-4">
              {block.replace(/^##\s+/, "")}
            </h2>
          );
        }
        const lines = block.split("\n");
        if (lines.every((line) => !line.trim().startsWith("##"))) {
          return (
            <div key={index} className="space-y-2">
              {lines.map((line, lineIndex) => (
                <p key={lineIndex} className="text-sm leading-8 text-muted">
                  {line}
                </p>
              ))}
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}
