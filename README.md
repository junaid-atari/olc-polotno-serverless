
## Deploying LAMBDAS to S3
Before started, make sure that you're logged in, to do so, run:
```shell
serverless login
```
Note: You need to have AWS CLI installed and configured. See [docs](https://www.serverless.com/framework/docs/providers/aws/guide/deploying).

### Staging Deployment:
```shell
serverless deploy
# or
serverless deploy -c serverless.yml
```

### Production Deployment:
```shell
serverless deploy -c serverless.prod.yml
```

### Single Lambda Deployment:
To deploy a single function, run:
```shell
serverless deploy function -s dev -f polotnoRenderUrl
```
