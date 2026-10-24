---
title: AWS Infrastructure with Terraform and Ansible
problem: Server setup is only repeatable if the infrastructure underneath it is code too.
solution: Terraform provisions the network and servers on AWS. Ansible roles then configure the web, database router and cache layers the same way every time.
tools: [Terraform, Ansible, AWS VPC, EC2, Security Groups, Apache, MySQL Router, Redis]
status: planned
priority: 5
period: Planned
---

## Problem

On-prem, I set up Apache, MySQL Router and Redis servers. Moving to AWS means the infrastructure underneath should be code too.

## Approach

- Terraform: VPC, subnets, security groups and EC2 instances.
- Ansible: roles for Apache, MySQL Router and Redis, run against the Terraform-created hosts.
- Destroy and rebuild the whole stack from the repo to prove it is repeatable.

## Outcome

Planned. A build log and architecture notes will be added when it is built.
