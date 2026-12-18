#!/usr/bin/env bash
set +u

mkdir -p /var/run/s6/container_environment
mkdir -p /run/s6/container_environment

if [ ! -f "/var/run/s6/container_environment/LOG_LEVEL" ]; then
    echo "info" > /var/run/s6/container_environment/LOG_LEVEL
fi
