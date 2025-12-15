#!/bin/bash
set -e

# Configuration - customize these
RESOURCE_GROUP="rg-pelle-pelottoman-verstas"
LOCATION="northeurope"
ACR_NAME="pellepelottomanacr"
APP_NAME="ca-pelle-pelottoman-verstas"
ENV_NAME="cae-pelle-pelottoman"
IMAGE_NAME="pelle-pelottoman-verstas"

echo "╔══════════════════════════════════════════════════════════╗"
echo "║                                                          ║"
echo "║   🚀 Deploying Pelle Pelottoman Verstas to Azure...      ║"
echo "║                                                          ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""

# Check if logged in
echo "🔐 Checking Azure login..."
az account show > /dev/null 2>&1 || { echo "Please run 'az login' first"; exit 1; }

# Create resource group
echo "📦 Creating resource group..."
az group create --name $RESOURCE_GROUP --location $LOCATION --output none

# Create ACR
echo "🐳 Creating Container Registry..."
az acr create --resource-group $RESOURCE_GROUP --name $ACR_NAME --sku Basic --admin-enabled true --output none 2>/dev/null || echo "   ACR already exists, continuing..."

# Build image
echo "🔨 Building Docker image in ACR..."
az acr build --registry $ACR_NAME --image $IMAGE_NAME:latest . --no-logs

# Create environment (ignore error if exists)
echo "🌍 Creating Container Apps environment..."
az containerapp env create --name $ENV_NAME --resource-group $RESOURCE_GROUP --location $LOCATION --output none 2>/dev/null || echo "   Environment already exists, continuing..."

# Get ACR password
echo "🔑 Getting ACR credentials..."
ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query "passwords[0].value" --output tsv)

# Check if app exists
APP_EXISTS=$(az containerapp show --name $APP_NAME --resource-group $RESOURCE_GROUP --query name --output tsv 2>/dev/null || echo "")

if [ -z "$APP_EXISTS" ]; then
    echo "🚀 Creating Container App..."
    az containerapp create \
      --name $APP_NAME \
      --resource-group $RESOURCE_GROUP \
      --environment $ENV_NAME \
      --image $ACR_NAME.azurecr.io/$IMAGE_NAME:latest \
      --target-port 3000 \
      --ingress external \
      --registry-server $ACR_NAME.azurecr.io \
      --registry-username $ACR_NAME \
      --registry-password "$ACR_PASSWORD" \
      --cpu 0.25 \
      --memory 0.5Gi \
      --min-replicas 0 \
      --max-replicas 3 \
      --env-vars NODE_ENV=production PORT=3000 \
      --output none
else
    echo "🔄 Updating existing Container App..."
    az containerapp update \
      --name $APP_NAME \
      --resource-group $RESOURCE_GROUP \
      --image $ACR_NAME.azurecr.io/$IMAGE_NAME:latest \
      --output none
fi

# Get URL
URL=$(az containerapp show --name $APP_NAME --resource-group $RESOURCE_GROUP --query properties.configuration.ingress.fqdn --output tsv)

echo ""
echo "╔══════════════════════════════════════════════════════════╗"
echo "║                                                          ║"
echo "║   ✅ Deployment complete!                                ║"
echo "║                                                          ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""
echo "🌐 Your app is available at:"
echo "   https://$URL"
echo ""
echo "🐕 Much deploy, very wow!"
echo ""
