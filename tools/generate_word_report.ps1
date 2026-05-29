$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.IO.Compression.FileSystem

function Ensure-Directory {
  param([string]$Path)
  if (-not (Test-Path -LiteralPath $Path)) {
    New-Item -ItemType Directory -Path $Path | Out-Null
  }
}

function Write-Utf8File {
  param(
    [string]$Path,
    [string]$Content
  )

  $directory = Split-Path -Parent $Path
  if ($directory) {
    Ensure-Directory -Path $directory
  }

  [System.IO.File]::WriteAllText($Path, $Content, [System.Text.UTF8Encoding]::new($false))
}

function Escape-Xml {
  param([string]$Text)
  if ($null -eq $Text) { return '' }
  return [System.Security.SecurityElement]::Escape($Text)
}

function ParagraphXml {
  param(
    [string]$Text,
    [string]$Style = '',
    [bool]$Bullet = $false
  )

  $escaped = Escape-Xml $Text
  $styleXml = if ($Style) { "<w:pStyle w:val=`"$Style`"/>" } else { '' }
  $bulletXml = if ($Bullet) { '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>' } else { '' }

  return @"
<w:p>
  <w:pPr>$styleXml$bulletXml</w:pPr>
  <w:r>
    <w:t xml:space="preserve">$escaped</w:t>
  </w:r>
</w:p>
"@
}

$root = Split-Path -Parent $PSScriptRoot
$outputDir = Join-Path $root 'dist'
$workDir = Join-Path $outputDir 'docx_build'
$docxPath = Join-Path $outputDir 'XPlore-JS-Project-Report.docx'
$zipPath = Join-Path $outputDir 'XPlore-JS-Project-Report.zip'
$timestamp = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")

if (Test-Path -LiteralPath $workDir) {
  Remove-Item -LiteralPath $workDir -Recurse -Force
}
Ensure-Directory -Path $workDir
Ensure-Directory -Path (Join-Path $workDir '_rels')
Ensure-Directory -Path (Join-Path $workDir 'docProps')
Ensure-Directory -Path (Join-Path $workDir 'word')
Ensure-Directory -Path (Join-Path $workDir 'word\_rels')

$paragraphs = @()
$paragraphs += ParagraphXml -Text 'XPlore JS' -Style 'Title'
$paragraphs += ParagraphXml -Text 'Project report for the JavaScript educational learning platform.' -Style 'Subtitle'
$paragraphs += ParagraphXml -Text ''

$sections = @(
  @{
    Heading = '1. Project Overview'
    Bullets = @(
      'XPlore JS is an educational web application for learning JavaScript.',
      'The project matches the assignment theme for educational software that teaches a programming language.',
      'It supports gradual learning, self-assessment, progress tracking, and adaptive recommendations.'
    )
  },
  @{
    Heading = '2. Technology Stack'
    Bullets = @(
      'Frontend: React with Vite.',
      'Backend: Node.js with Express.',
      'Database: PostgreSQL.',
      'Authentication and security: JWT, bcrypt, helmet, and CORS.'
    )
  },
  @{
    Heading = '3. Main Features'
    Bullets = @(
      'User registration and login.',
      'Structured JavaScript learning units with examples and explanations.',
      'Per-unit quizzes and a review quiz.',
      'Stored quiz attempts and pass/fail results.',
      'Dashboard statistics, progress chart, and recommendation logic.',
      'Responsive frontend with improved mobile navigation and quick-access drawer.'
    )
  },
  @{
    Heading = '4. Database Design'
    Bullets = @(
      'users table stores name, email, hashed password, created_at, and last_visit.',
      'units table stores the ordered learning material and unlock configuration.',
      'quiz_questions table stores unit and review questions, answer options, correct index, and explanation.',
      'quiz_attempts table stores score, max score, pass/fail, answer payload, review flag, and timestamp.'
    )
  },
  @{
    Heading = '5. Learning Flow'
    Bullets = @(
      'The learner logs in and lands on the dashboard.',
      'Units unlock progressively based on the previous unit score threshold.',
      'Each unit contains study material and a quiz.',
      'Quiz submissions update user progress and dashboard statistics.',
      'The review quiz checks broader retention across the course.'
    )
  },
  @{
    Heading = '6. Recommendation Logic'
    Bullets = @(
      'The dashboard recommends actions based on quiz history and progress.',
      'It handles low scores, repeated struggle, unlocked next units, blocked progression, and review-quiz follow-up.',
      'Recommendations are available through a quick-access drawer so they stay reachable without cluttering the page.'
    )
  },
  @{
    Heading = '7. Content Structure'
    Bullets = @(
      'The application currently includes 10 guided JavaScript units.',
      'Topics span fundamentals, variables, functions, objects, DOM, async behavior, APIs, debugging, and organization.',
      'Content is seeded through db/seed.sql and can be updated safely with db/update_content.sql without deleting user progress.'
    )
  },
  @{
    Heading = '8. Project Files'
    Bullets = @(
      'server.js initializes the API.',
      'routes/auth.js handles registration, login, and profile.',
      'routes/units.js handles learning units and quizzes.',
      'routes/dashboard.js computes stats and adaptive recommendations.',
      'client/src contains the React interface and dashboard pages.',
      'db/init.sql defines the schema and db/seed.sql loads the course content.'
    )
  },
  @{
    Heading = '9. Local Setup'
    Bullets = @(
      'Create the PostgreSQL database and run db/init.sql and db/seed.sql.',
      'Set the DATABASE_URL and other environment variables in .env.',
      'Run npm run dev for the backend and npm run client for the frontend.',
      'Open the frontend in the browser and test registration, units, quizzes, and the dashboard.'
    )
  },
  @{
    Heading = '10. Conclusion'
    Bullets = @(
      'XPlore JS is a complete educational JavaScript learning platform.',
      'It combines theory, quizzes, tracking, and adaptive guidance in one application.',
      'The project is suitable for presentation, demonstration, and submission.'
    )
  }
)

foreach ($section in $sections) {
  $paragraphs += ParagraphXml -Text $section.Heading -Style 'Heading1'
  foreach ($bullet in $section.Bullets) {
    $paragraphs += ParagraphXml -Text $bullet -Bullet:$true
  }
  $paragraphs += ParagraphXml -Text ''
}

$documentBody = ($paragraphs -join "`n")

Write-Utf8File -Path (Join-Path $workDir '[Content_Types].xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>
"@

Write-Utf8File -Path (Join-Path $workDir '_rels\.rels') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>
"@

Write-Utf8File -Path (Join-Path $workDir 'docProps\core.xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>XPlore JS Project Report</dc:title>
  <dc:creator>OpenAI Codex</dc:creator>
  <cp:lastModifiedBy>OpenAI Codex</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">$timestamp</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">$timestamp</dcterms:modified>
</cp:coreProperties>
"@

Write-Utf8File -Path (Join-Path $workDir 'docProps\app.xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Microsoft Office Word</Application>
  <DocSecurity>0</DocSecurity>
  <ScaleCrop>false</ScaleCrop>
  <Company>OpenAI</Company>
  <LinksUpToDate>false</LinksUpToDate>
  <SharedDoc>false</SharedDoc>
  <HyperlinksChanged>false</HyperlinksChanged>
  <AppVersion>16.0000</AppVersion>
</Properties>
"@

Write-Utf8File -Path (Join-Path $workDir 'word\document.xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:wp14="http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:w10="urn:schemas-microsoft-com:office:word" xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml" xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup" xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk" xmlns:wne="http://schemas.microsoft.com/office/2006/relationships" xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" mc:Ignorable="w14 wp14">
  <w:body>
$documentBody
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>
      <w:cols w:space="708"/>
      <w:docGrid w:linePitch="360"/>
    </w:sectPr>
  </w:body>
</w:document>
"@

Write-Utf8File -Path (Join-Path $workDir 'word\_rels\document.xml.rels') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>
</Relationships>
"@

Write-Utf8File -Path (Join-Path $workDir 'word\styles.xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Aptos" w:hAnsi="Aptos" w:eastAsia="Aptos" w:cs="Aptos"/>
        <w:sz w:val="22"/>
        <w:szCs w:val="22"/>
        <w:color w:val="334155"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:spacing w:after="140"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:basedOn w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:spacing w:after="200"/></w:pPr>
    <w:rPr>
      <w:b/>
      <w:color w:val="132344"/>
      <w:sz w:val="38"/>
      <w:szCs w:val="38"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Subtitle">
    <w:name w:val="Subtitle"/>
    <w:basedOn w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:spacing w:after="220"/></w:pPr>
    <w:rPr>
      <w:color w:val="64748B"/>
      <w:sz w:val="24"/>
      <w:szCs w:val="24"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:spacing w:before="220" w:after="120"/></w:pPr>
    <w:rPr>
      <w:b/>
      <w:color w:val="132344"/>
      <w:sz w:val="28"/>
      <w:szCs w:val="28"/>
    </w:rPr>
  </w:style>
</w:styles>
"@

Write-Utf8File -Path (Join-Path $workDir 'word\numbering.xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:abstractNum w:abstractNumId="0">
    <w:multiLevelType w:val="hybridMultilevel"/>
    <w:lvl w:ilvl="0">
      <w:start w:val="1"/>
      <w:numFmt w:val="bullet"/>
      <w:lvlText w:val="•"/>
      <w:lvlJc w:val="left"/>
      <w:pPr>
        <w:ind w:left="720" w:hanging="360"/>
      </w:pPr>
      <w:rPr>
        <w:rFonts w:ascii="Symbol" w:hAnsi="Symbol"/>
      </w:rPr>
    </w:lvl>
  </w:abstractNum>
  <w:num w:numId="1">
    <w:abstractNumId w:val="0"/>
  </w:num>
</w:numbering>
"@

if (Test-Path -LiteralPath $zipPath) {
  Remove-Item -LiteralPath $zipPath -Force
}
if (Test-Path -LiteralPath $docxPath) {
  Remove-Item -LiteralPath $docxPath -Force
}

[System.IO.Compression.ZipFile]::CreateFromDirectory($workDir, $zipPath)
Move-Item -LiteralPath $zipPath -Destination $docxPath

Write-Output "Created Word report: $docxPath"
