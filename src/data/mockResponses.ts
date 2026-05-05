import type { Incident, IncidentScenario, ResolutionPlan } from '../types/arp.types'

interface MockScenarioResponse {
  incident: Incident
  plan: ResolutionPlan
}

const makeIncident = (scenario: IncidentScenario, summary: string, service: string, signals: Incident['signals']): Incident => ({
  id: `inc-${Date.now()}`,
  title: scenario.label,
  summary,
  service,
  severity: scenario.defaultSeverity,
  environment: 'production',
  status: 'investigating',
  signals,
})

const makePlan = (summary: string, confidence: number, actions: ResolutionPlan['actions']): ResolutionPlan => ({
  id: `plan-${Date.now()}`,
  summary,
  confidence,
  actions,
})

export const getMockResponseForScenario = (scenario: IncidentScenario): MockScenarioResponse => {
  switch (scenario.id) {
    case 'health-check':
      return {
        incident: makeIncident(scenario, 'Telemetry indicates service health is within acceptable baseline.', 'agent-api', [
          { label: 'Error Rate', value: '0.2', unit: '%', status: 'normal' },
          { label: 'Latency', value: '45', unit: 'ms', status: 'normal' },
          { label: 'CPU', value: '12', unit: '%', status: 'normal' },
          { label: 'Memory', value: '34', unit: '%', status: 'normal' },
        ]),
        plan: makePlan('No active degradation detected. Maintain passive monitoring and close incident.', 94, [
          { id: 'a1', name: 'Validate API Health', description: 'Verify all service probes return green.', type: 'check', target: 'agent-api', estimatedDuration: '30s' },
          { id: 'a2', name: 'Review Live Telemetry', description: 'Confirm metric trends are stable over 15 minutes.', type: 'analyze', target: 'metrics pipeline', estimatedDuration: '45s' },
          { id: 'a3', name: 'Close Or De-Escalate Incident', description: 'Resolve incident if no additional anomalies are present.', type: 'remediate', target: 'incident queue', estimatedDuration: '20s' },
        ]),
      }
    case 'port-flapping':
      return {
        incident: makeIncident(scenario, 'Interface instability detected with recurring state transitions.', 'fabric-core', [
          { label: 'Flap Count', value: '47', unit: '/hr', status: 'critical' },
          { label: 'Affected VLANs', value: '3', unit: '', status: 'warning' },
          { label: 'Impacted Hosts', value: '12', unit: '', status: 'warning' },
        ]),
        plan: makePlan('Stabilize interface state and prevent cascading topology churn.', 91, [
          { id: 'b1', name: 'Isolate Flapping Interface', description: 'Temporarily suppress affected port to stop oscillation.', type: 'mitigate', target: 'core-sw-01/Gi0/1' },
          { id: 'b2', name: 'Assess Network Impact', description: 'Map impacted VLAN paths and host reachability.', type: 'analyze', target: 'east fabric segment' },
          { id: 'b3', name: 'Apply Port Dampening', description: 'Enable dampening thresholds and hold-down timer.', type: 'remediate', target: 'switch policy' },
          { id: 'b4', name: 'Restore Connectivity', description: 'Re-enable interface and verify stable forwarding.', type: 'verify', target: 'fabric core links' },
        ]),
      }
    case 'api-latency':
      return {
        incident: makeIncident(scenario, 'Tail latency regression detected under elevated traffic.', 'agent-api', [
          { label: 'P99 Latency', value: '2400', unit: 'ms', status: 'critical' },
          { label: 'Error Rate', value: '3.2', unit: '%', status: 'warning' },
          { label: 'CPU', value: '78', unit: '%', status: 'warning' },
          { label: 'Active Connections', value: '1247', unit: '', status: 'warning' },
        ]),
        plan: makePlan('Reduce queue depth and rebalance request load while preserving availability.', 87, [
          { id: 'c1', name: 'Assess Blast Radius', description: 'Identify impacted endpoints and tenant segments.', type: 'analyze', target: 'api gateway + traces' },
          { id: 'c2', name: 'Apply Immediate Mitigation', description: 'Enable adaptive rate limiting and route spillover traffic.', type: 'mitigate', target: 'edge gateway' },
          { id: 'c3', name: 'Verify Recovery', description: 'Track p95/p99 metrics for sustained recovery window.', type: 'verify', target: 'live telemetry board' },
        ]),
      }
    case 'packet-loss':
      return {
        incident: makeIncident(scenario, 'Persistent packet drop observed on east-zone transit path.', 'east-zone-network', [
          { label: 'Packet Loss', value: '18.5', unit: '%', status: 'critical' },
          { label: 'Latency', value: '210', unit: 'ms', status: 'warning' },
          { label: 'Error Rate', value: '5.1', unit: '%', status: 'critical' },
          { label: 'CPU', value: '60', unit: '%', status: 'normal' },
          { label: 'Memory', value: '70', unit: '%', status: 'warning' },
        ]),
        plan: makePlan('Mitigate transit loss and validate path health before full normalization.', 87, [
          { id: 'd1', name: 'Assess Blast Radius', description: 'Identify affected zones and dependent services.', type: 'analyze', target: 'east-zone-3 path' },
          { id: 'd2', name: 'Apply Immediate Mitigation', description: 'Shift traffic to alternate uplink and tune QoS profile.', type: 'mitigate', target: 'routing policy engine' },
          { id: 'd3', name: 'Verify Recovery', description: 'Validate packet delivery and retransmit levels.', type: 'verify', target: 'network telemetry' },
        ]),
      }
    case 'cpu-saturation':
      return {
        incident: makeIncident(scenario, 'Compute node saturation is causing request throttling.', 'worker-cluster', [
          { label: 'CPU Utilization', value: '98', unit: '%', status: 'critical' },
          { label: 'Load Average', value: '24.3', unit: '', status: 'critical' },
          { label: 'Memory', value: '91', unit: '%', status: 'critical' },
          { label: 'Throttled Requests', value: '340', unit: '/s', status: 'critical' },
        ]),
        plan: makePlan('Relieve resource pressure and re-balance workloads to stabilize service throughput.', 92, [
          { id: 'e1', name: 'Identify CPU Consumers', description: 'Profile top workers and isolate expensive jobs.', type: 'analyze', target: 'worker-12' },
          { id: 'e2', name: 'Apply Resource Throttling', description: 'Throttle low-priority queues to preserve critical workloads.', type: 'mitigate', target: 'job scheduler' },
          { id: 'e3', name: 'Scale Horizontally', description: 'Provision additional workers and rebalance queues.', type: 'remediate', target: 'compute autoscaler' },
          { id: 'e4', name: 'Confirm Stabilization', description: 'Verify utilization and queue depth return to baseline.', type: 'verify', target: 'cluster telemetry' },
        ]),
      }
    default:
      return {
        incident: makeIncident(scenario, 'Unknown incident scenario received.', 'unknown-service', []),
        plan: makePlan('No plan available for unknown scenario.', 0, []),
      }
  }
}
