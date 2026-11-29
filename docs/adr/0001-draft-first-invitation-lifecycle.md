# Draft-first invitation lifecycle before checkout

Status: accepted

The initial PRD placed Midtrans checkout before dashboard access, which prevents couples from previewing their own names, events, and photos before paying. We decided to use a draft-first lifecycle where authenticated users create and edit an unpublished Invitation draft for free (previewed privately without claiming a public Subdomain), and only trigger Midtrans checkout when ready to activate a live Subdomain. We chose this over pay-before-edit to reduce checkout friction while preventing subdomain squatting by reserving Subdomains strictly upon confirmed Midtrans settlement.
