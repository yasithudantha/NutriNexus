import os
import re

directory = r"c:\Users\PC\IdeaProjects\healthapp\src\main\resources\db\migration"

replacements = [
    (r"IDENTITY\(1,1\)", "AUTO_INCREMENT"),
    (r"NVARCHAR\(MAX\)", "TEXT"),
    (r"NVARCHAR", "VARCHAR"),
    (r"DATETIME2", "DATETIME"),
    (r"SYSUTCDATETIME\(\)", "CURRENT_TIMESTAMP"),
    (r" N'", " '"),
    (r"\(N'", "('")
]

for filename in os.listdir(directory):
    if filename.endswith(".sql"):
        filepath = os.path.join(directory, filename)
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
            
        for old, new in replacements:
            content = re.sub(old, new, content)
            
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)

print("Converted SQL files for MySQL.")
