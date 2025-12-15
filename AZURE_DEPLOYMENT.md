# ☁️ Azure Container Apps Deployment Guide

## Pelle Pelottoman Verstas - Azure Deployment

This guide will help you deploy the application to Azure Container Apps, which is the easiest and most cost-effective way to host containerized applications.

---

## 📛 Suggested Azure Resource Names

| Resource | Suggested Name |
|----------|----------------|
| **Resource Group** | `rg-pelle-pelottoman-verstas` |
| **Container Registry** | `pellepelottomanacr` (must be globally unique) |
| **Container Apps Environment** | `cae-pelle-pelottoman` |
| **Container App** | `ca-pelle-pelottoman-verstas` |
| **Log Analytics Workspace** | `law-pelle-pelottoman` |

Or shorter alternatives:
- `vibecoder-showcase`
- `hackathon-showcase`
- `pelleverstas`

---

## 🛠️ Prerequisites

1. **Azure CLI installed**: https://docs.microsoft.com/en-us/cli/azure/install-azure-cli
2. **Azure subscription**: Your company subscription
3. **Docker installed locally** (optional, for local testing)

---

## 📋 Step-by-Step Deployment

### Step 1: Login to Azure

```bash
# Login to Azure
az login

# Verify your subscription
az account show

# If you have multiple subscriptions, select the correct one
az account set --subscription "YOUR_SUBSCRIPTION_NAME_OR_ID"
```

### Step 2: Create Resource Group

```bash
# Create a resource group (choose a location close to you)
az group create \
  --name rg-pelle-pelottoman-verstas \
  --location northeurope

# Or for other regions:
# --location westeurope
# --location swedencentral
```

### Step 3: Create Azure Container Registry (ACR)

```bash
# Create Container Registry
az acr create \
  --resource-group rg-pelle-pelottoman-verstas \
  --name pellepelottomanacr \
  --sku Basic \
  --admin-enabled true

# Get the login server name
az acr show \
  --name pellepelottomanacr \
  --query loginServer \
  --output tsv

# Should output: pellepelottomanacr.azurecr.io
```

### Step 4: Build and Push Docker Image

```bash
# Navigate to your project directory
cd /home/saber/Code/WebsiteCollector

# Build and push image directly to ACR (no local Docker needed!)
az acr build \
  --registry pellepelottomanacr \
  --image pelle-pelottoman-verstas:v1.0.0 \
  --image pelle-pelottoman-verstas:latest \
  .

# Verify the image was pushed
az acr repository list --name pellepelottomanacr --output table
```

### Step 5: Create Container Apps Environment

```bash
# Create Log Analytics Workspace (required for Container Apps)
az monitor log-analytics workspace create \
  --resource-group rg-pelle-pelottoman-verstas \
  --workspace-name law-pelle-pelottoman \
  --location northeurope

# Get the workspace ID and key
LOG_ANALYTICS_WORKSPACE_ID=$(az monitor log-analytics workspace show \
  --resource-group rg-pelle-pelottoman-verstas \
  --workspace-name law-pelle-pelottoman \
  --query customerId \
  --output tsv)

LOG_ANALYTICS_KEY=$(az monitor log-analytics workspace get-shared-keys \
  --resource-group rg-pelle-pelottoman-verstas \
  --workspace-name law-pelle-pelottoman \
  --query primarySharedKey \
  --output tsv)

# Create Container Apps Environment
az containerapp env create \
  --name cae-pelle-pelottoman \
  --resource-group rg-pelle-pelottoman-verstas \
  --location northeurope \
  --logs-workspace-id $LOG_ANALYTICS_WORKSPACE_ID \
  --logs-workspace-key $LOG_ANALYTICS_KEY
```

### Step 6: Get ACR Credentials

```bash
# Get ACR credentials
ACR_PASSWORD=$(az acr credential show \
  --name pellepelottomanacr \
  --query "passwords[0].value" \
  --output tsv)

echo "ACR Password: $ACR_PASSWORD"
```

### Step 7: Deploy Container App

```bash
# Deploy the Container App
az containerapp create \
  --name ca-pelle-pelottoman-verstas \
  --resource-group rg-pelle-pelottoman-verstas \
  --environment cae-pelle-pelottoman \
  --image pellepelottomanacr.azurecr.io/pelle-pelottoman-verstas:latest \
  --target-port 3000 \
  --ingress external \
  --registry-server pellepelottomanacr.azurecr.io \
  --registry-username pellepelottomanacr \
  --registry-password $ACR_PASSWORD \
  --cpu 0.25 \
  --memory 0.5Gi \
  --min-replicas 0 \
  --max-replicas 3 \
  --env-vars NODE_ENV=production PORT=3000

# Get the URL of your app
az containerapp show \
  --name ca-pelle-pelottoman-verstas \
  --resource-group rg-pelle-pelottoman-verstas \
  --query properties.configuration.ingress.fqdn \
  --output tsv
```

Your app will be available at: `https://ca-pelle-pelottoman-verstas.<random>.northeurope.azurecontainerapps.io`

---

## 🔄 Updating the Application

When you make changes, follow these steps to deploy updates:

```bash
# 1. Build and push new image
cd /home/saber/Code/WebsiteCollector
az acr build \
  --registry pellepelottomanacr \
  --image pelle-pelottoman-verstas:v1.0.1 \
  --image pelle-pelottoman-verstas:latest \
  .

# 2. Update the container app
az containerapp update \
  --name ca-pelle-pelottoman-verstas \
  --resource-group rg-pelle-pelottoman-verstas \
  --image pellepelottomanacr.azurecr.io/pelle-pelottoman-verstas:latest
```

---

## 💾 Adding Persistent Storage (Optional)

For production use with persistent data:

```bash
# Create Azure Storage Account
az storage account create \
  --name pellepelottomanstorage \
  --resource-group rg-pelle-pelottoman-verstas \
  --location northeurope \
  --sku Standard_LRS

# Create file shares
az storage share create \
  --name pelle-data \
  --account-name pellepelottomanstorage

az storage share create \
  --name pelle-projects \
  --account-name pellepelottomanstorage

# Get storage account key
STORAGE_KEY=$(az storage account keys list \
  --account-name pellepelottomanstorage \
  --query "[0].value" \
  --output tsv)

# Add storage to Container Apps environment
az containerapp env storage set \
  --name cae-pelle-pelottoman \
  --resource-group rg-pelle-pelottoman-verstas \
  --storage-name pellestorage \
  --azure-file-account-name pellepelottomanstorage \
  --azure-file-account-key $STORAGE_KEY \
  --azure-file-share-name pelle-data \
  --access-mode ReadWrite

# Update app with volume mount (requires YAML config for full setup)
```

---

## 💰 Cost Estimation

Azure Container Apps pricing (North Europe):
- **Free tier**: First 180,000 vCPU-seconds and 360,000 GiB-seconds per month FREE
- **Beyond free tier**: ~$0.000024/vCPU-second, ~$0.000003/GiB-second

For this app with low traffic:
- **Estimated cost**: $0 - $5/month (likely stays in free tier!)
- **Scale to zero**: App scales down when not in use

---

## 🧹 Cleanup (Delete All Resources)

```bash
# Delete everything
az group delete \
  --name rg-pelle-pelottoman-verstas \
  --yes \
  --no-wait
```

---

## 🔧 Troubleshooting

### View Logs
```bash
az containerapp logs show \
  --name ca-pelle-pelottoman-verstas \
  --resource-group rg-pelle-pelottoman-verstas \
  --follow
```

### Check App Status
```bash
az containerapp show \
  --name ca-pelle-pelottoman-verstas \
  --resource-group rg-pelle-pelottoman-verstas \
  --query "{Status:properties.runningStatus, URL:properties.configuration.ingress.fqdn}"
```

### Restart App
```bash
az containerapp revision restart \
  --name ca-pelle-pelottoman-verstas \
  --resource-group rg-pelle-pelottoman-verstas \
  --revision $(az containerapp revision list \
    --name ca-pelle-pelottoman-verstas \
    --resource-group rg-pelle-pelottoman-verstas \
    --query "[0].name" \
    --output tsv)
```

---

## 🚀 Alternative: One-Command Deployment Script

Save this as `deploy.sh`:

```bash
#!/bin/bash
set -e

# Configuration
RESOURCE_GROUP="rg-pelle-pelottoman-verstas"
LOCATION="northeurope"
ACR_NAME="pellepelottomanacr"
APP_NAME="ca-pelle-pelottoman-verstas"
ENV_NAME="cae-pelle-pelottoman"
IMAGE_NAME="pelle-pelottoman-verstas"

echo "🚀 Deploying Pelle Pelottoman Verstas to Azure..."

# Create resource group
echo "📦 Creating resource group..."
az group create --name $RESOURCE_GROUP --location $LOCATION --output none

# Create ACR
echo "🐳 Creating Container Registry..."
az acr create --resource-group $RESOURCE_GROUP --name $ACR_NAME --sku Basic --admin-enabled true --output none

# Build image
echo "🔨 Building Docker image..."
az acr build --registry $ACR_NAME --image $IMAGE_NAME:latest . --output none

# Create environment
echo "🌍 Creating Container Apps environment..."
az containerapp env create --name $ENV_NAME --resource-group $RESOURCE_GROUP --location $LOCATION --output none 2>/dev/null || true

# Get ACR password
ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query "passwords[0].value" --output tsv)

# Deploy app
echo "🚀 Deploying Container App..."
az containerapp create \
  --name $APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --environment $ENV_NAME \
  --image $ACR_NAME.azurecr.io/$IMAGE_NAME:latest \
  --target-port 3000 \
  --ingress external \
  --registry-server $ACR_NAME.azurecr.io \
  --registry-username $ACR_NAME \
  --registry-password $ACR_PASSWORD \
  --cpu 0.25 \
  --memory 0.5Gi \
  --min-replicas 0 \
  --max-replicas 3 \
  --output none 2>/dev/null || \
az containerapp update \
  --name $APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --image $ACR_NAME.azurecr.io/$IMAGE_NAME:latest \
  --output none

# Get URL
URL=$(az containerapp show --name $APP_NAME --resource-group $RESOURCE_GROUP --query properties.configuration.ingress.fqdn --output tsv)

echo ""
echo "✅ Deployment complete!"
echo "🌐 Your app is available at: https://$URL"
echo ""
echo "🐕 Much deploy, very wow!"
```

Run with:
```bash
chmod +x deploy.sh
./deploy.sh
```

---

Happy deploying! 🎉
