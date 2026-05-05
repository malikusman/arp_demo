import type { IncidentScenario } from '../types/arp.types'

export const INCIDENT_SCENARIOS: IncidentScenario[] = [
  {
    id: 'health-check',
    label: 'Health Check',
    icon: 'Activity',
    description: 'Validate API health and confirm telemetry freshness',
    scenario: 'Perform a health check on the agent-api service',
    defaultSeverity: 'info',
    expectedTrace: ['Validate API Health', 'Review Live Telemetry', 'Close Or De-Escalate Incident'],
  },
  {
    id: 'port-flapping',
    label: 'FAB: Port Flapping',
    icon: 'Network',
    description: 'Fabric switch port repeatedly cycling up/down',
    scenario: 'Port flapping detected on fabric switch core-sw-01, interface Gi0/1',
    defaultSeverity: 'major',
    expectedTrace: ['Isolate Flapping Interface', 'Assess Network Impact', 'Apply Port Dampening', 'Restore Connectivity'],
  },
  {
    id: 'api-latency',
    label: 'API Latency Spike',
    icon: 'TrendingUp',
    description: 'Response times spiking on API service',
    scenario: 'API latency spike detected — p99 latency exceeding 2000ms on agent-api',
    defaultSeverity: 'major',
    expectedTrace: ['Assess Blast Radius', 'Apply Immediate Mitigation', 'Verify Recovery'],
  },
  {
    id: 'packet-loss',
    label: 'Packet Loss Event',
    icon: 'Wifi',
    description: 'Packet loss detected across network segment',
    scenario: 'Packet loss event — 18.5% packet loss across network-segment east-zone-3',
    defaultSeverity: 'major',
    expectedTrace: ['Assess Blast Radius', 'Apply Immediate Mitigation', 'Verify Recovery'],
  },
  {
    id: 'cpu-saturation',
    label: 'CPU Saturation',
    icon: 'Cpu',
    description: 'Compute resource exhaustion on service node',
    scenario: 'CPU saturation detected — compute node worker-12 at 98% utilization',
    defaultSeverity: 'critical',
    expectedTrace: ['Identify CPU Consumers', 'Apply Resource Throttling', 'Scale Horizontally', 'Confirm Stabilization'],
  },
]
