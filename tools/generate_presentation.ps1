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

function New-RunXml {
  param(
    [string]$Text,
    [int]$FontSize = 1800,
    [bool]$Bold = $false,
    [string]$Color = '1F2937'
  )

  $boldTag = if ($Bold) { ' b="1"' } else { '' }
  $escaped = Escape-Xml $Text
  return "<a:r><a:rPr lang=`"en-US`" sz=`"$FontSize`"$boldTag dirty=`"0`" smtClean=`"0`"><a:solidFill><a:srgbClr val=`"$Color`"/></a:solidFill></a:rPr><a:t>$escaped</a:t></a:r>"
}

function New-ParagraphXml {
  param(
    [string]$Text,
    [int]$Level = 0,
    [bool]$Bullet = $false,
    [int]$FontSize = 1800,
    [bool]$Bold = $false,
    [string]$Color = '334155'
  )

  $run = New-RunXml -Text $Text -FontSize $FontSize -Bold:$Bold -Color $Color
  if ($Bullet) {
    return "<a:p><a:pPr lvl=`"$Level`"><a:buChar char=`"•`"/></a:pPr>$run<a:endParaRPr lang=`"en-US`" sz=`"$FontSize`"/></a:p>"
  }

  return "<a:p><a:pPr lvl=`"$Level`"/>$run<a:endParaRPr lang=`"en-US`" sz=`"$FontSize`"/></a:p>"
}

function New-TextShapeXml {
  param(
    [int]$Id,
    [string]$Name,
    [int]$X,
    [int]$Y,
    [int]$Cx,
    [int]$Cy,
    [string[]]$Paragraphs,
    [string]$Fill = '',
    [string]$Line = '',
    [string]$BodyPr = '<a:bodyPr wrap="square" rtlCol="0" anchor="t"/>'
  )

  $fillXml = if ($Fill) { "<a:solidFill><a:srgbClr val=`"$Fill`"/></a:solidFill>" } else { '<a:noFill/>' }
  $lineXml = if ($Line) { "<a:ln w=`"12700`"><a:solidFill><a:srgbClr val=`"$Line`"/></a:solidFill></a:ln>" } else { '<a:ln><a:noFill/></a:ln>' }
  $paragraphXml = ($Paragraphs -join '')

  return @"
<p:sp>
  <p:nvSpPr>
    <p:cNvPr id="$Id" name="$Name"/>
    <p:cNvSpPr txBox="1"/>
    <p:nvPr/>
  </p:nvSpPr>
  <p:spPr>
    <a:xfrm><a:off x="$X" y="$Y"/><a:ext cx="$Cx" cy="$Cy"/></a:xfrm>
    <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
    $fillXml
    $lineXml
  </p:spPr>
  <p:txBody>
    $BodyPr
    <a:lstStyle/>
    $paragraphXml
  </p:txBody>
</p:sp>
"@
}

function New-AccentBarXml {
  param(
    [int]$Id,
    [int]$X,
    [int]$Y,
    [int]$Cx,
    [int]$Cy,
    [string]$Color = '2563EB'
  )

  return @"
<p:sp>
  <p:nvSpPr>
    <p:cNvPr id="$Id" name="Accent Bar $Id"/>
    <p:cNvSpPr/>
    <p:nvPr/>
  </p:nvSpPr>
  <p:spPr>
    <a:xfrm><a:off x="$X" y="$Y"/><a:ext cx="$Cx" cy="$Cy"/></a:xfrm>
    <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
    <a:solidFill><a:srgbClr val="$Color"/></a:solidFill>
    <a:ln><a:noFill/></a:ln>
  </p:spPr>
</p:sp>
"@
}

function New-SlideXml {
  param(
    [string]$Title,
    [string[]]$Bullets,
    [string]$Footer = '',
    [string]$Tag = ''
  )

  $titleParagraphs = @(
    New-ParagraphXml -Text $Title -FontSize 2600 -Bold:$true -Color '132344'
  )

  $bodyParagraphs = @()
  if ($Tag) {
    $bodyParagraphs += New-ParagraphXml -Text $Tag -FontSize 1200 -Bold:$true -Color '2563EB'
  }
  foreach ($bullet in $Bullets) {
    $bodyParagraphs += New-ParagraphXml -Text $bullet -Bullet:$true -FontSize 1800 -Color '334155'
  }

  $footerParagraphs = @()
  if ($Footer) {
    $footerParagraphs += New-ParagraphXml -Text $Footer -FontSize 1200 -Color '64748B'
  }

  $shapes = @(
    New-AccentBarXml -Id 2 -X 380000 -Y 300000 -Cx 180000 -Cy 4650000
    New-TextShapeXml -Id 3 -Name 'Slide Title' -X 650000 -Y 420000 -Cx 8200000 -Cy 600000 -Paragraphs $titleParagraphs
    New-TextShapeXml -Id 4 -Name 'Slide Body' -X 700000 -Y 1220000 -Cx 7800000 -Cy 2900000 -Paragraphs $bodyParagraphs
  )

  if ($Footer) {
    $shapes += New-TextShapeXml -Id 5 -Name 'Slide Footer' -X 700000 -Y 4350000 -Cx 7800000 -Cy 300000 -Paragraphs $footerParagraphs
  }

  $shapeXml = ($shapes -join "`n")

  return @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr>
        <p:cNvPr id="1" name=""/>
        <p:cNvGrpSpPr/>
        <p:nvPr/>
      </p:nvGrpSpPr>
      <p:grpSpPr>
        <a:xfrm>
          <a:off x="0" y="0"/>
          <a:ext cx="0" cy="0"/>
          <a:chOff x="0" y="0"/>
          <a:chExt cx="0" cy="0"/>
        </a:xfrm>
      </p:grpSpPr>
      $shapeXml
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>
"@
}

function New-TitleSlideXml {
  param(
    [string]$Title,
    [string]$Subtitle,
    [string]$Meta
  )

  $titleParagraphs = @(
    New-ParagraphXml -Text $Title -FontSize 3200 -Bold:$true -Color '132344'
  )
  $subtitleParagraphs = @(
    New-ParagraphXml -Text $Subtitle -FontSize 1900 -Color '334155'
  )
  $metaParagraphs = @(
    New-ParagraphXml -Text $Meta -FontSize 1400 -Bold:$true -Color '2563EB'
  )

  $shapes = @(
    New-AccentBarXml -Id 2 -X 600000 -Y 700000 -Cx 1200000 -Cy 160000
    New-TextShapeXml -Id 3 -Name 'Title' -X 700000 -Y 1050000 -Cx 7600000 -Cy 900000 -Paragraphs $titleParagraphs
    New-TextShapeXml -Id 4 -Name 'Subtitle' -X 700000 -Y 2150000 -Cx 7600000 -Cy 900000 -Paragraphs $subtitleParagraphs
    New-TextShapeXml -Id 5 -Name 'Meta' -X 700000 -Y 3550000 -Cx 7600000 -Cy 400000 -Paragraphs $metaParagraphs
  )

  $shapeXml = ($shapes -join "`n")

  return @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr>
        <p:cNvPr id="1" name=""/>
        <p:cNvGrpSpPr/>
        <p:nvPr/>
      </p:nvGrpSpPr>
      <p:grpSpPr>
        <a:xfrm>
          <a:off x="0" y="0"/>
          <a:ext cx="0" cy="0"/>
          <a:chOff x="0" y="0"/>
          <a:chExt cx="0" cy="0"/>
        </a:xfrm>
      </p:grpSpPr>
      $shapeXml
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>
"@
}

$root = Split-Path -Parent $PSScriptRoot
$outputDir = Join-Path $root 'dist'
$workDir = Join-Path $outputDir 'pptx_build'
$pptxPath = Join-Path $outputDir 'XPlore-JS-Project-Presentation.pptx'
$zipPath = Join-Path $outputDir 'XPlore-JS-Project-Presentation.zip'

if (Test-Path -LiteralPath $workDir) {
  Remove-Item -LiteralPath $workDir -Recurse -Force
}
Ensure-Directory -Path $workDir
Ensure-Directory -Path $outputDir

$slides = @(
  @{
    Type = 'title'
    Title = 'XPlore JS'
    Subtitle = 'Educational web platform for learning JavaScript through units, quizzes, progress tracking, and adaptive recommendations.'
    Meta = 'Project presentation'
  },
  @{
    Title = 'Project Goal'
    Tag = 'Assignment fit'
    Bullets = @(
      'Implements Theme 2: educational software for learning a programming language.',
      'Targets JavaScript learning with structured units, examples, exercises, and self-assessment.',
      'Supports gradual progression, progress monitoring, and adaptive next-step guidance.'
    )
    Footer = 'Built as a full-stack web application.'
  },
  @{
    Title = 'Technology Stack'
    Tag = 'Implementation'
    Bullets = @(
      'Frontend: React with Vite for a fast single-page interface.',
      'Backend: Node.js and Express REST API.',
      'Database: PostgreSQL for users, units, quiz questions, and attempt history.',
      'Security: JWT authentication, bcrypt password hashing, helmet, and CORS.'
    )
    Footer = 'Environment configured with .env variables.'
  },
  @{
    Title = 'System Architecture'
    Tag = 'High-level flow'
    Bullets = @(
      'Users authenticate through register and login endpoints and receive a JWT token.',
      'Frontend stores the token and calls protected API routes for dashboard, units, quizzes, and profile.',
      'Backend reads and writes learning progress in PostgreSQL and computes unlock rules and recommendations.'
    )
    Footer = 'Core API files: server.js, routes/auth.js, routes/units.js, routes/dashboard.js.'
  },
  @{
    Title = 'Database Design'
    Tag = 'Schema'
    Bullets = @(
      'users: account data, hashed password, creation date, and last visit.',
      'units: ordered learning content with title, slug, overview, content, code example, unlock score, and advanced flag.',
      'quiz_questions: per-unit and review-quiz questions with options, correct answer, and explanation.',
      'quiz_attempts: saved scores, pass/fail state, answers JSON, review flag, and timestamps.'
    )
    Footer = 'Schema defined in db/init.sql.'
  },
  @{
    Title = 'Learning Content'
    Tag = 'Course structure'
    Bullets = @(
      '10 guided units cover JavaScript fundamentals through DOM, async behavior, APIs, debugging, and code organization.',
      'Each unit includes learning material, overview text, and a code example.',
      'Content is seeded with db/seed.sql and can be safely extended with db/update_content.sql without erasing progress.'
    )
    Footer = 'Unlocks are based on the previous unit score threshold.'
  },
  @{
    Title = 'Quiz and Review Logic'
    Tag = 'Assessment'
    Bullets = @(
      'Every unit has its own quiz and results are stored in quiz_attempts.',
      'Passing threshold is 70 percent for both unit quizzes and the review quiz.',
      'The review quiz randomly selects six review questions and grades exactly the displayed question IDs.'
    )
    Footer = 'Quiz submission returns score, max score, pass/fail result, and detailed answer feedback.'
  },
  @{
    Title = 'Dashboard and Recommendations'
    Tag = 'Adaptive behavior'
    Bullets = @(
      'Dashboard shows completed units, average score, completion rate, and a progress-by-unit chart.',
      'Recommendation logic reacts to low scores, repeated struggle, unlocked next units, blocked progression, and review quiz history.',
      'Quick-access recommendation drawer keeps guidance visible without cluttering the main page.'
    )
    Footer = 'Recommendation scenarios are computed in routes/dashboard.js.'
  },
  @{
    Title = 'User Experience'
    Tag = 'Frontend highlights'
    Bullets = @(
      'English-only interface with redesigned authentication screens and structured dashboard navigation.',
      'Responsive layout for desktop and Android/mobile web views.',
      'Clear result banners after quiz submission, direct dashboard routing, and consistent branding as XPlore JS.'
    )
    Footer = 'Main UI files live under client/src.'
  },
  @{
    Title = 'Setup and Demonstration'
    Tag = 'Run locally'
    Bullets = @(
      'Create PostgreSQL database and load db/init.sql plus db/seed.sql.',
      'Set DATABASE_URL and other variables in .env.',
      'Run backend with npm run dev and frontend with npm run client.',
      'Optional safe content refresh uses db/update_content.sql to preserve user progress.'
    )
    Footer = 'Default local frontend: http://localhost:5173'
  },
  @{
    Title = 'Conclusion'
    Tag = 'Project outcome'
    Bullets = @(
      'XPlore JS delivers a complete JavaScript learning workflow: study, quiz, review, and track progress.',
      'The project satisfies the main educational-software requirements of the assignment.',
      'The architecture is simple to demo locally and extend with more units, charts, or teaching features.'
    )
    Footer = 'Prepared for presentation and submission.'
  }
)

$slideCount = $slides.Count
$timestamp = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")

Ensure-Directory -Path (Join-Path $workDir '_rels')
Ensure-Directory -Path (Join-Path $workDir 'docProps')
Ensure-Directory -Path (Join-Path $workDir 'ppt')
Ensure-Directory -Path (Join-Path $workDir 'ppt\_rels')
Ensure-Directory -Path (Join-Path $workDir 'ppt\slides')
Ensure-Directory -Path (Join-Path $workDir 'ppt\slides\_rels')
Ensure-Directory -Path (Join-Path $workDir 'ppt\slideLayouts')
Ensure-Directory -Path (Join-Path $workDir 'ppt\slideLayouts\_rels')
Ensure-Directory -Path (Join-Path $workDir 'ppt\slideMasters')
Ensure-Directory -Path (Join-Path $workDir 'ppt\slideMasters\_rels')
Ensure-Directory -Path (Join-Path $workDir 'ppt\theme')

$contentTypesSlides = ''
$presentationSlideRels = ''
$presentationSlideIds = ''

for ($i = 1; $i -le $slideCount; $i++) {
  $slide = $slides[$i - 1]
  $slideXml = if ($slide.Type -eq 'title') {
    New-TitleSlideXml -Title $slide.Title -Subtitle $slide.Subtitle -Meta $slide.Meta
  } else {
    New-SlideXml -Title $slide.Title -Bullets $slide.Bullets -Footer $slide.Footer -Tag $slide.Tag
  }

  Write-Utf8File -Path (Join-Path $workDir "ppt\slides\slide$i.xml") -Content $slideXml
  Write-Utf8File -Path (Join-Path $workDir "ppt\slides\_rels\slide$i.xml.rels") -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>
"@

  $contentTypesSlides += "  <Override PartName=`"/ppt/slides/slide$i.xml`" ContentType=`"application/vnd.openxmlformats-officedocument.presentationml.slide+xml`"/>`n"
  $presentationSlideRels += "  <Relationship Id=`"rId$($i + 1)`" Type=`"http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide`" Target=`"slides/slide$i.xml`"/>`n"
  $presentationSlideIds += "    <p:sldId id=`"$([int](255 + $i))`" r:id=`"rId$($i + 1)`"/>`n"
}

Write-Utf8File -Path (Join-Path $workDir '[Content_Types].xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  <Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>
  <Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>
  <Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
$contentTypesSlides</Types>
"@

Write-Utf8File -Path (Join-Path $workDir '_rels\.rels') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>
"@

Write-Utf8File -Path (Join-Path $workDir 'docProps\core.xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>XPlore JS Project Presentation</dc:title>
  <dc:creator>OpenAI Codex</dc:creator>
  <cp:lastModifiedBy>OpenAI Codex</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">$timestamp</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">$timestamp</dcterms:modified>
</cp:coreProperties>
"@

Write-Utf8File -Path (Join-Path $workDir 'docProps\app.xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Microsoft Office PowerPoint</Application>
  <PresentationFormat>On-screen Show (16:9)</PresentationFormat>
  <Slides>$slideCount</Slides>
  <Notes>0</Notes>
  <HiddenSlides>0</HiddenSlides>
  <MMClips>0</MMClips>
  <ScaleCrop>false</ScaleCrop>
  <HeadingPairs>
    <vt:vector size="2" baseType="variant">
      <vt:variant><vt:lpstr>Theme</vt:lpstr></vt:variant>
      <vt:variant><vt:i4>1</vt:i4></vt:variant>
    </vt:vector>
  </HeadingPairs>
  <TitlesOfParts>
    <vt:vector size="$slideCount" baseType="lpstr">
      <vt:lpstr>XPlore JS Project Presentation</vt:lpstr>
$(for ($i = 2; $i -le $slideCount; $i++) { "      <vt:lpstr>Slide $i</vt:lpstr>" })
    </vt:vector>
  </TitlesOfParts>
  <Company>OpenAI</Company>
  <LinksUpToDate>false</LinksUpToDate>
  <SharedDoc>false</SharedDoc>
  <HyperlinksChanged>false</HyperlinksChanged>
  <AppVersion>16.0000</AppVersion>
</Properties>
"@

Write-Utf8File -Path (Join-Path $workDir 'ppt\presentation.xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" saveSubsetFonts="1" autoCompressPictures="0">
  <p:sldMasterIdLst>
    <p:sldMasterId id="2147483648" r:id="rId1"/>
  </p:sldMasterIdLst>
  <p:sldIdLst>
$presentationSlideIds  </p:sldIdLst>
  <p:sldSz cx="9144000" cy="5143500"/>
  <p:notesSz cx="6858000" cy="9144000"/>
  <p:defaultTextStyle/>
</p:presentation>
"@

Write-Utf8File -Path (Join-Path $workDir 'ppt\_rels\presentation.xml.rels') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>
$presentationSlideRels</Relationships>
"@

Write-Utf8File -Path (Join-Path $workDir 'ppt\slideMasters\slideMaster1.xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld name="Office Theme">
    <p:bg>
      <p:bgPr>
        <a:solidFill><a:srgbClr val="F8FBFF"/></a:solidFill>
        <a:effectLst/>
      </p:bgPr>
    </p:bg>
    <p:spTree>
      <p:nvGrpSpPr>
        <p:cNvPr id="1" name=""/>
        <p:cNvGrpSpPr/>
        <p:nvPr/>
      </p:nvGrpSpPr>
      <p:grpSpPr>
        <a:xfrm>
          <a:off x="0" y="0"/>
          <a:ext cx="0" cy="0"/>
          <a:chOff x="0" y="0"/>
          <a:chExt cx="0" cy="0"/>
        </a:xfrm>
      </p:grpSpPr>
    </p:spTree>
  </p:cSld>
  <p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
  <p:sldLayoutIdLst>
    <p:sldLayoutId id="2147483649" r:id="rId1"/>
  </p:sldLayoutIdLst>
  <p:txStyles>
    <p:titleStyle/>
    <p:bodyStyle/>
    <p:otherStyle/>
  </p:txStyles>
</p:sldMaster>
"@

Write-Utf8File -Path (Join-Path $workDir 'ppt\slideMasters\_rels\slideMaster1.xml.rels') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>
</Relationships>
"@

Write-Utf8File -Path (Join-Path $workDir 'ppt\slideLayouts\slideLayout1.xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1">
  <p:cSld name="Blank">
    <p:spTree>
      <p:nvGrpSpPr>
        <p:cNvPr id="1" name=""/>
        <p:cNvGrpSpPr/>
        <p:nvPr/>
      </p:nvGrpSpPr>
      <p:grpSpPr>
        <a:xfrm>
          <a:off x="0" y="0"/>
          <a:ext cx="0" cy="0"/>
          <a:chOff x="0" y="0"/>
          <a:chExt cx="0" cy="0"/>
        </a:xfrm>
      </p:grpSpPr>
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sldLayout>
"@

Write-Utf8File -Path (Join-Path $workDir 'ppt\slideLayouts\_rels\slideLayout1.xml.rels') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
</Relationships>
"@

Write-Utf8File -Path (Join-Path $workDir 'ppt\theme\theme1.xml') -Content @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="XPlore Theme">
  <a:themeElements>
    <a:clrScheme name="XPlore Colors">
      <a:dk1><a:srgbClr val="1F2937"/></a:dk1>
      <a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>
      <a:dk2><a:srgbClr val="132344"/></a:dk2>
      <a:lt2><a:srgbClr val="EEF4FF"/></a:lt2>
      <a:accent1><a:srgbClr val="2563EB"/></a:accent1>
      <a:accent2><a:srgbClr val="0EA5E9"/></a:accent2>
      <a:accent3><a:srgbClr val="16A34A"/></a:accent3>
      <a:accent4><a:srgbClr val="F59E0B"/></a:accent4>
      <a:accent5><a:srgbClr val="64748B"/></a:accent5>
      <a:accent6><a:srgbClr val="334155"/></a:accent6>
      <a:hlink><a:srgbClr val="2563EB"/></a:hlink>
      <a:folHlink><a:srgbClr val="7C3AED"/></a:folHlink>
    </a:clrScheme>
    <a:fontScheme name="XPlore Fonts">
      <a:majorFont>
        <a:latin typeface="Aptos Display"/>
        <a:ea typeface=""/>
        <a:cs typeface=""/>
      </a:majorFont>
      <a:minorFont>
        <a:latin typeface="Aptos"/>
        <a:ea typeface=""/>
        <a:cs typeface=""/>
      </a:minorFont>
    </a:fontScheme>
    <a:fmtScheme name="XPlore Format">
      <a:fillStyleLst>
        <a:solidFill><a:schemeClr val="phClr"/></a:solidFill>
        <a:gradFill rotWithShape="1">
          <a:gsLst>
            <a:gs pos="0"><a:schemeClr val="phClr"><a:tint val="50000"/><a:satMod val="300000"/></a:schemeClr></a:gs>
            <a:gs pos="100000"><a:schemeClr val="phClr"><a:tint val="15000"/><a:satMod val="350000"/></a:schemeClr></a:gs>
          </a:gsLst>
          <a:lin ang="5400000" scaled="0"/>
        </a:gradFill>
        <a:gradFill rotWithShape="1">
          <a:gsLst>
            <a:gs pos="0"><a:schemeClr val="phClr"><a:satMod val="130000"/><a:lumMod val="102000"/><a:lumOff val="98000"/></a:schemeClr></a:gs>
            <a:gs pos="100000"><a:schemeClr val="phClr"><a:satMod val="120000"/><a:lumMod val="103000"/><a:lumOff val="97000"/></a:schemeClr></a:gs>
          </a:gsLst>
          <a:lin ang="5400000" scaled="0"/>
        </a:gradFill>
      </a:fillStyleLst>
      <a:lnStyleLst>
        <a:ln w="9525" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>
        <a:ln w="25400" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>
        <a:ln w="38100" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>
      </a:lnStyleLst>
      <a:effectStyleLst>
        <a:effectStyle><a:effectLst/></a:effectStyle>
        <a:effectStyle><a:effectLst/></a:effectStyle>
        <a:effectStyle><a:effectLst/></a:effectStyle>
      </a:effectStyleLst>
      <a:bgFillStyleLst>
        <a:solidFill><a:schemeClr val="phClr"/></a:solidFill>
        <a:solidFill><a:schemeClr val="phClr"><a:tint val="95000"/><a:satMod val="170000"/></a:schemeClr></a:solidFill>
        <a:gradFill rotWithShape="1">
          <a:gsLst>
            <a:gs pos="0"><a:schemeClr val="phClr"><a:tint val="93000"/><a:satMod val="150000"/></a:schemeClr></a:gs>
            <a:gs pos="50000"><a:schemeClr val="phClr"><a:tint val="98000"/><a:satMod val="130000"/></a:schemeClr></a:gs>
            <a:gs pos="100000"><a:schemeClr val="phClr"><a:tint val="90000"/><a:satMod val="120000"/></a:schemeClr></a:gs>
          </a:gsLst>
          <a:path path="circle"><a:fillToRect l="50000" t="50000" r="50000" b="50000"/></a:path>
        </a:gradFill>
      </a:bgFillStyleLst>
    </a:fmtScheme>
  </a:themeElements>
  <a:objectDefaults/>
  <a:extraClrSchemeLst/>
</a:theme>
"@

if (Test-Path -LiteralPath $zipPath) {
  Remove-Item -LiteralPath $zipPath -Force
}
if (Test-Path -LiteralPath $pptxPath) {
  Remove-Item -LiteralPath $pptxPath -Force
}

[System.IO.Compression.ZipFile]::CreateFromDirectory($workDir, $zipPath)
Move-Item -LiteralPath $zipPath -Destination $pptxPath

Write-Output "Created presentation: $pptxPath"
