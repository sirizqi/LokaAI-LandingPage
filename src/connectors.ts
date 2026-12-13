type Connector = { name: string; asset: string }

type ConnectorGroup = { id: 'documents' | 'projects' | 'support'; title: string; platforms: Connector[] }

export const connectorGroups: ConnectorGroup[] = [
  {
    id: 'documents',
    title: 'Dokumentasi dan wiki',
    platforms: [
      { name: 'Outline', asset: 'outline.svg' },
      { name: 'Notion', asset: 'notion.svg' },
      { name: 'Confluence Cloud', asset: 'confluence.svg' },
      { name: 'AFFiNE', asset: 'affine.png' },
      { name: 'Slite', asset: 'slite.png' },
      { name: 'Tettra', asset: 'tettra.png' },
      { name: 'GitBook', asset: 'gitbook.png' },
      { name: 'Docsio', asset: 'docsio.png' },
    ],
  },
  {
    id: 'projects',
    title: 'Proyek dan tugas',
    platforms: [
      { name: 'Azure DevOps', asset: 'azuredevops.svg' },
      { name: 'Jira Cloud', asset: 'jira.svg' },
      { name: 'GitHub Issues', asset: 'github.svg' },
      { name: 'Trello', asset: 'trello.svg' },
      { name: 'Plane', asset: 'plane.svg' },
      { name: 'Monday.com', asset: 'monday.png' },
      { name: 'Asana', asset: 'asana.svg' },
      { name: 'ClickUp', asset: 'clickup.svg' },
      { name: 'Linear', asset: 'linear.svg' },
      { name: 'Taiga', asset: 'taiga.png' },
      { name: 'Wrike', asset: 'wrike.png' },
      { name: 'Teamwork.com', asset: 'teamwork.png' },
    ],
  },
  {
    id: 'support',
    title: 'Pusat bantuan dan komunitas',
    platforms: [
      { name: 'Zendesk', asset: 'zendesk.svg' },
      { name: 'Helpjuice', asset: 'helpjuice.png' },
      { name: 'Bloomfire', asset: 'bloomfire.png' },
      { name: 'Zoho Desk', asset: 'zoho-desk.png' },
    ],
  },
]
