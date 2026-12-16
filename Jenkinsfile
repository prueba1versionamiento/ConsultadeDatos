def dockerImage = ''
def dockerImageLatest = ''
def continueBuild = 'true'
def manualBuild = 'false'
def SONAR_BUGS = ''
def SONAR_VULNS = ''
def SONAR_SMELLS = ''
def SONAR_BLOCKERS = ''
def SONAR_HIGH_ISSUES = ''
def SONAR_STATUS = ''
def SONAR_SECURITY_HOTSPOTS = ''
def vcritical = ''
def vhigh = ''
def vmedium = ''
def vlow = ''
def SCOUT_DETAILS = "{}"
def SONAR_ISSUES_DETAILS = "{}"
def SONAR_HOTSPOTS_RAW = "{}"

def getChangeString() {
    MAX_MSG_LEN = 100
    def changeString = ''
    def changeLogSets = currentBuild.changeSets
    for (int i = 0; i < changeLogSets.size(); i++) {
        def entries = changeLogSets[i].items
        for (int j = 0; j < entries.length; j++) {
            def entry = entries[j]
            truncated_msg = entry.msg.take(MAX_MSG_LEN)
            changeString += " - ${truncated_msg} [${entry.author}]\n"
        }
    }
    if (!changeString) {
        changeString = ' - Sin cambios'
    }
    return changeString
}

def sendEmail(status, v_critical, v_high, v_medium, v_low, sBugs, sVulns, sSmells, SONAR_BLOCKERS, SONAR_HIGH_ISSUES, SONAR_SECURITY_HOTSPOTS, SONAR_STATUS) {
    emailext(
        to: 'produccionti@coopdaquilema.com,cc:seguridadinformacion@coopdaquilema.com',
        subject: "FRONTEND ZIMA PROD CI/CD - " + status + " ($JOB_NAME)",
        attachmentsPattern: 'reporte_seguridad_zima-frontend.html',
        body: """
    <div style="font-family: Arial, sans-serif; max-width: 600px; background-color: #ffffff; padding: 20px; border: 1px solid #ddd; border-radius: 8px; color: #333333;">
        
        <table style="width:100%; margin-bottom: 20px;">
            <tr>
                <td>
                    <h2 style="color: #333; margin: 0;">🚀 Reporte de Despliegue: ${status}</h2>
                    <p style="font-size: 13px; color: #666; margin: 5px 0 0 0;"><strong>Versión:</strong> 2.0.${BUILD_ID} | <strong>Entorno:</strong> Producción</p>
                </td>
                <td style="width: 120px;">
                    <div style="background-color: ${SONAR_STATUS == 'PASSED' ? '#dcfce7' : '#fee2e2'} !important; bgcolor: ${SONAR_STATUS == 'PASSED' ? '#dcfce7' : '#fee2e2'}; padding: 10px; border-radius: 8px; text-align: center; border: 1px solid ${SONAR_STATUS == 'PASSED' ? '#86efac' : '#fca5a5'};">
                        <span style="color: ${SONAR_STATUS == 'PASSED' ? '#166534' : '#991b1b'} !important; font-size: 18px; font-weight: bold;">${SONAR_STATUS == 'PASSED' ? '✓' : '✕'}</span>
                        <div style="font-size: 9px; color: #666 !important; font-weight: bold;">QUALITY GATE</div>
                        <div style="font-size: 13px; color: ${SONAR_STATUS == 'PASSED' ? '#166534' : '#991b1b'} !important; font-weight: bold;">${SONAR_STATUS}</div>
                    </div>
                </td>
            </tr>
        </table>
        
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">

        <h3 style="font-size: 15px; color: #444;">🛡️ Vulnerabilidades del Contenedor (Docker Scout)</h3>
        <table style="width:100%; border-spacing: 2px; text-align: center; font-weight: bold; color: #ffffff !important;">
            <tr>
                <td style="background-color: #7a1212 !important; bgcolor: #7a1212; padding: 12px; border-radius: 4px 0 0 4px;"> ${v_critical}<br><span style="font-size: 9px;">CRITICAL</span></td>
                <td style="background-color: #d63c3c !important; bgcolor: #d63c3c; padding: 12px;"> ${v_high}<br><span style="font-size: 9px;">HIGH</span></td>
                <td style="background-color: #e68a00 !important; bgcolor: #e68a00; padding: 12px;"> ${v_medium}<br><span style="font-size: 9px;">MEDIUM</span></td>
                <td style="background-color: #f0c078 !important; bgcolor: #f0c078; padding: 12px; border-radius: 0 4px 4px 0; color: #333 !important;"> ${v_low}<br><span style="font-size: 9px;">LOW</span></td>
            </tr>
        </table>

        <div style="margin-top: 10px;">
            <a href="${BUILD_URL}console" style="color: #007bff; text-decoration: none; font-size: 14px;">
                🔍 Ver listado completo de paquetes en Jenkins
            </a>
        </div>

        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">

        <h3 style="font-size: 15px; color: #444;">📊 Calidad y Riesgo de Código (SonarQube)</h3>
        <table style="width: 100%; text-align: center; color: #ffffff !important; font-weight: bold; border-spacing: 4px; margin-bottom: 10px;">
            <tr>
                <td style="background-color: #4a90e2 !important; bgcolor: #4a90e2; padding: 12px; border-radius: 4px;"> ${sBugs}<br><span style="font-size: 9px;">BUGS</span> </td>
                <td style="background-color: #f5a623 !important; bgcolor: #f5a623; padding: 12px; border-radius: 4px;"> ${sVulns}<br><span style="font-size: 9px;">VULNERAB.</span> </td>
                <td style="background-color: #9b9b9b !important; bgcolor: #9b9b9b; padding: 12px; border-radius: 4px;"> ${sSmells}<br><span style="font-size: 9px;">SMELLS</span> </td>
            </tr>
        </table>

        <table style="width: 100%; border-spacing: 4px; text-align: center; font-weight: bold; color: #ffffff !important; margin-bottom: 15px;">
            <tr>
                <td style="background-color: #7a1212 !important; bgcolor: #000000; padding: 12px; border-radius: 4px; width: 50%;">
                    ${SONAR_BLOCKERS} <br> <span style="font-size: 9px;">BLOCKERS</span>
                </td>
                <td style="background-color: #c53030 !important; bgcolor: #c53030; padding: 12px; border-radius: 4px; width: 50%;">
                    ${SONAR_HIGH_ISSUES} <br> <span style="font-size: 9px;">HIGH ISSUES</span>
                </td>
            </tr>
        </table>

        <h3 style="font-size: 15px; color: #444;">🔐 SEGURIDAD CRÍTICA (SonarQube)</h3>
        ${SONAR_SECURITY_HOTSPOTS}
        
        <p style="text-align: right; margin-top: 15px;">
            <a href="https://sonarqube.coopdaquilema.com/dashboard?id=zima-frontend" style="color: #3182ce; font-size: 11px; text-decoration: none; font-weight: bold;">🔍 Ver detalles en SonarQube</a>
        </p>

        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;"/>

        <h3 style="font-size: 15px; color: #444;">📝 Cambios en esta versión:</h3>
        <div style="background: #f9f9f9; padding: 12px; border-left: 4px solid #007bff; font-size: 12px; color: #333; border-radius: 4px;">
            <pre style="margin: 0; white-space: pre-wrap; font-family: inherit;">${getChangeString()}</pre>
        </div>

        <p style="font-size: 11px; color: #888; border-top: 1px solid #eee; padding-top: 15px; margin-top: 20px;">
            Acceso al Backend: <a href="https://zimacore.coopdaquilema.com" style="color: #4e9bcd; text-decoration: none;">https://zimacore.coopdaquilema.com</a><br/>
            <strong>Notificaciones CI/CD</strong> - Cooperativa Daquilema
        </p>
    </div>
""",
        mimeType: 'text/html'
        )
}

def generarReportePDF(String issuesJsonRaw, String hotspotsJsonRaw, String scoutJsonRaw) {
    def reportFile = 'reporte_seguridad_zima-frontend.html'
    def sonarHtml = ""
    def scoutHtml = ""
    def fechaEcuador = new Date().format('dd/MM/yyyy HH:mm', TimeZone.getTimeZone('America/Guayaquil'))
    
    def colorVino = "#63171b" 
    def fondoVinoClaro = "#fdf2f2"
    
    int totalBlockers = 0
    int totalCriticalScout = 0
    int totalHotspots = 0

    try {
        if (scoutJsonRaw && scoutJsonRaw.startsWith("{")) {
            def sarif = readJSON text: scoutJsonRaw
            def results = sarif.runs?.getAt(0)?.results ?: []
            results.each { res ->
                def message = res.message?.text ?: ""
                if (message =~ /(?i)Severity\s*:\s*CRITICAL/) {
                    totalCriticalScout++
                    def ruleId = res.ruleId ?: "Vulnerability"
                    def matchPkg = (message =~ /(?i)Package\s*:\s*([^\s]+)/)
                    def pkgInfo = matchPkg ? matchPkg[0][1] : "N/A"

                    scoutHtml += """
                        <tr>
                            <td style='color: white; background-color: ${colorVino}; font-weight: bold; font-size: 10px; text-align: center;'>${ruleId}</td>
                            <td style='font-size: 10px; font-weight: bold; color: ${colorVino};'>${pkgInfo}</td>
                            <td style='font-size: 10px; white-space: pre-wrap; background-color: ${fondoVinoClaro}; border: 1px solid ${colorVino};'>${message}</td>
                        </tr>"""
                }
            }
        }
    } catch (e) { echo "Error Scout: ${e.message}" }

    try {
        if (issuesJsonRaw && issuesJsonRaw.startsWith("{")) {
            def sonarJson = readJSON text: issuesJsonRaw
            if (sonarJson.issues) {
                sonarJson.issues.each { issue ->
                    if (issue.severity == 'BLOCKER') {
                        totalBlockers++
                        def file = issue.component?.split('/')?.last() ?: 'N/A'
                        sonarHtml += """
                            <tr>
                                <td style='background-color: ${colorVino}; color: white; font-weight: bold; font-size: 9px; text-align: center;'>⛔ BLOCKER</td>
                                <td style='font-family: monospace; font-size: 10px; color: ${colorVino}; font-weight: bold;'>${file}</td>
                                <td style='font-size: 10px; border: 1px solid ${colorVino};'>${issue.message}</td>
                            </tr>"""
                    }
                }
            }
        }

        if (hotspotsJsonRaw && hotspotsJsonRaw.startsWith("{")) {
            def hotspotsJson = readJSON text: hotspotsJsonRaw
            hotspotsJson.hotspots?.each { hs ->
                if (hs.vulnerabilityProbability == 'HIGH' || hs.vulnerabilityProbability == 'CRITICAL') {
                    totalHotspots++
                    
                    def category = hs.securityCategory ? "🔐 ${hs.securityCategory.toUpperCase()}" : "🛡️ SECURITY RISK"
                    if (category.contains("SQL-INJECTION")) category = "🔐 SQL INJECTION"
                    
                    def file = hs.component?.split('/')?.last() ?: 'N/A'
                    sonarHtml += """
                        <tr>
                            <td style='background-color: ${colorVino}; color: white; font-weight: bold; font-size: 9px; text-align: center; border: 1px solid white;'>${category}</td>
                            <td style='font-family: monospace; font-size: 10px; color: ${colorVino}; font-weight: bold; border: 1px solid #ddd;'>${file}</td>
                            <td style='font-size: 10px; border: 1px solid #ddd;'>${hs.message}</td>
                        </tr>"""
                }
            }
        }
    } catch (e) { echo "Error Sonar: ${e.message}" }

    def htmlContent = """
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body { font-family: 'Helvetica', Arial, sans-serif; padding: 20px; color: #1a202c; }
            .header { background: ${colorVino}; color: white; padding: 20px; border-radius: 8px; margin-bottom: 15px; }
            .summary-box { display: flex; gap: 10px; margin-bottom: 20px; }
            .stat { border: 2px solid ${colorVino}; padding: 10px; border-radius: 8px; text-align: center; flex: 1; }
            .stat-val { display: block; font-size: 22px; font-weight: bold; color: ${colorVino}; }
            .stat-lbl { font-size: 10px; text-transform: uppercase; color: #555; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 25px; table-layout: fixed; }
            th { background: ${colorVino}; color: white; border: 1px solid ${colorVino}; padding: 10px; text-align: left; font-size: 11px; }
            td { border: 1px solid #ddd; padding: 8px; vertical-align: top; word-wrap: break-word; }
            .section-title { border-left: 6px solid ${colorVino}; padding-left: 10px; color: ${colorVino}; font-size: 18px; font-weight: bold; margin: 20px 0 10px 0; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1 style='margin:0;'>Reporte Crítico de Seguridad</h1>
            <p style='margin:5px 0 0 0;'>zima-frontend | Build: 2.0.${env.BUILD_ID} | ${fechaEcuador}</p>
        </div>

        <div class="summary-box">
            <div class="stat"><span class="stat-val">${totalCriticalScout}</span><span class="stat-lbl">Critical (Scout)</span></div>
            <div class="stat"><span class="stat-val">${totalBlockers}</span><span class="stat-lbl">Blockers (Sonar)</span></div>
            <div class="stat"><span class="stat-val">${totalHotspots}</span><span class="stat-lbl">Hotspots (Seguridad)</span></div>
        </div>

        <h3 class="section-title">🚨 Hallazgos CRITICAL (Docker Scout)</h3>
        <table>
            <thead><tr><th width="15%">ID</th><th width="20%">Paquete</th><th>Descripción</th></tr></thead>
            <tbody>${scoutHtml ?: "<tr><td colspan='3' style='text-align:center;'>✅ Sin vulnerabilidades críticas.</td></tr>"}</tbody>
        </table>

        <h3 class="section-title">📊 Calidad y Seguridad Crítica (SonarQube)</h3>
        <table>
            <thead><tr><th width="20%">Tipo</th><th width="30%">Archivo</th><th>Riesgo Detectado</th></tr></thead>
            <tbody>${sonarHtml ?: "<tr><td colspan='3' style='text-align:center;'>✅ Sin hallazgos bloqueantes.</td></tr>"}</tbody>
        </table>
    </body>
    </html>
    """
    writeFile file: reportFile, text: htmlContent
}

pipeline {
    agent {
        kubernetes {
            //workspaceVolume hostPathWorkspaceVolume(hostPath: '/var/cache-zima/')
            yaml '''
                apiVersion: v1
                kind: Pod
                metadata:
                  labels:
                    principal: principal
                spec:
                  securityContext:
                    runAsUser: 0
                    runAsGroup: 0
                  containers:
                  - name: sonar-scanner
                    image: sonarsource/sonar-scanner-cli:latest
                    command:
                    - cat
                    tty: true
                  - name: node-zima
                    image: node:20.11.1
                    command:
                    - cat
                    tty: true
                    volumeMounts:
                    - name: zima-recursos
                      mountPath: /var/recursos
                    - name: zima-recursos
                      mountPath: /root/.cache
                      subPath: prod/cache/.cache
                    - name: zima-recursos
                      mountPath: /root/.npm
                      subPath: prod/cache/.npm
                  - name: docker-zima
                    image: docker:latest
                    command:
                    - cat
                    tty: true
                    volumeMounts:
                    - name: docker-sock
                      mountPath: /var/run/docker.sock
                    - name: zima-recursos
                      mountPath: /var/recursos
                  - name: docker-kubectl
                    image: eclipsefdn/kubectl:latest
                    command:
                    - cat
                    tty: true
                    securityContext:
                      privileged: true
                  imagePullSecrets:
                  - name: "regcred"
                  nodeSelector:
                    nodo: "jenkins"
                  volumes:
                  - name: docker-sock
                    hostPath:
                      path: /var/run/docker.sock
                  - name: zima-recursos
                    nfs:
                      server: 192.168.4.16
                      path: /var/coacfd-nfs/zima_recursos
            '''
        }
    }
    stages {
        stage('validation-changes') {
            steps {
                dir('zimang') {
                    script {
                        def strCount = sh(returnStdout: true, script: "git diff --name-only $GIT_COMMIT $GIT_PREVIOUS_COMMIT| grep zimang/ | wc -l").trim()
                        if (strCount == '0') {
                            echo 'Skipping build no files updated'
                            continueBuild = false
                        } else {
                            echo 'Changes found in the zimang module'
                        }
                        if (currentBuild.rawBuild.getCauses()[0].toString().contains('UserIdCause')) {
                            echo 'Manual build triggered'
                            manualBuild = true
                        } else {
                            echo 'No manual build triggered'
                            manualBuild = false
                        }
                    }
                }
            }
        }
        stage('build')  {
            when {
                expression {
                    return manualBuild || continueBuild
                }
            }
            steps {
                container('node-zima') {
                    dir('recursos') {
                        sh 'cp -r /var/recursos/prod/frontend_pipeline/* ./'
                    }
                    dir('zimang') {
                        sh 'npm install --legacy-peer-deps'
                        sh """
                            cd ./lib
                            mv \$(ls cima-lib* | sort -V | tail -n 1) cima.tgz
                            npm install --legacy-peer-deps cima.tgz
                            cd ..
                        """
                        sh 'npm run prod_daqui'
                    }
                }
                container('docker-zima') {
                    script {
                        docker.withRegistry('https://registry-1.docker.io', 'dockerhubCOACFD') {
                            dockerImage = docker.build("coacfd/nginx-core_prod:3.0.${env.BUILD_ID}", '-f ./zimang/Dockerfile .')
                            dockerImageLatest = docker.build('coacfd/nginx-core_prod:latest', '-f ./zimang/Dockerfile .')
                        }
                    }
                }
            }
        }
        stage('Procesos en Paralelo: Calidad, Seguridad y Despliegue') {
            parallel {
                stage('SonarQube Analysis & Metrics') {
                    when { expression { return manualBuild || continueBuild } }
                    steps {
                        container('sonar-scanner') {
                            script {
                                withCredentials([string(credentialsId: 'sonarqube', variable: 'SONAR_AUTH_TOKEN')]) {
                                    def SONAR_HOST_URL = 'https://sonarqube.coopdaquilema.com/'
                                    def sonar_project_key = 'zima-frontend'
                                    def sonar_project_name = 'Zima-Core Frontend'
                                    withSonarQubeEnv(credentialsId: 'sonarqube', installationName: 'sonarqube') {
                                        sh """
                                            sonar-scanner \
                                            -Dsonar.host.url=${SONAR_HOST_URL} \
                                            -Dsonar.token=${SONAR_AUTH_TOKEN} \
                                            -Dsonar.projectKey=${sonar_project_key} \
                                            -Dsonar.projectName='${sonar_project_name}' \
                                            -Dsonar.sources=./zimang/src \
                                            -Dsonar.exclusions=**/node_modules/**,**/dist/**,**/*.spec.ts \
                                            -Dsonar.projectVersion=2.0.${env.BUILD_ID}
                                        """
                                    }
                                    timeout(time: 15, unit: 'MINUTES') {
                                        def qg = waitForQualityGate() 
                                        SONAR_STATUS = (qg.status == "OK") ? "PASSED" : "FAILED"
                                    }
                                    def response = sh(script: "curl -s -u ${SONAR_AUTH_TOKEN}: '${SONAR_HOST_URL}api/measures/component?component=${sonar_project_key}&metricKeys=bugs,vulnerabilities,code_smells'", returnStdout: true).trim()
                                    SONAR_BUGS = (response =~ /"metric":"bugs","value":"(\d+)"/)[0][1] ?: "0"
                                    SONAR_VULNS = (response =~ /"metric":"vulnerabilities","value":"(\d+)"/)[0][1] ?: "0"
                                    SONAR_SMELLS = (response =~ /"metric":"code_smells","value":"(\d+)"/)[0][1] ?: "0"
                                    SONAR_BLOCKERS = sh(
                                        script: "curl -s -u ${SONAR_AUTH_TOKEN}: '${SONAR_HOST_URL}api/issues/search?componentKeys=${sonar_project_key}&resolved=false&severities=BLOCKER&types=CODE_SMELL&ps=1' | sed -n 's/.*\"total\":\\([0-9]*\\).*/\\1/p'", 
                                        returnStdout: true
                                    ).trim()
                                    SONAR_HIGH_ISSUES = sh(
                                        script: "curl -s -u ${SONAR_AUTH_TOKEN}: '${SONAR_HOST_URL}api/issues/search?componentKeys=${sonar_project_key}&facets=severities&ps=1' | grep -o '\"val\":\"CRITICAL\",\"count\":[0-9]*' | awk -F: '{print \$NF}' || echo 0", 
                                        returnStdout: true
                                    ).trim()
                                    def gateRes = sh(script: "curl -s -u ${SONAR_AUTH_TOKEN}: '${SONAR_HOST_URL}api/qualitygates/project_status?projectKey=${sonar_project_key}'", returnStdout: true).trim()
                                    //def statusValue = (gateRes =~ /"status":"(.*?)"/)[0][1]
                                    //SONAR_STATUS = (statusValue == "OK") ? "PASSED" : "FAILED"
                                    withCredentials([usernamePassword(credentialsId: 'sonarqube-user', passwordVariable: 'S_PASS', usernameVariable: 'S_USER')]) {
                                    
                                        def awkScript = '''
                                        awk -v RS='{' -v FS='[:,]' '
                                        /HIGH/ && /securityCategory/ {
                                            for(i=1;i<=NF;i++) {
                                                if($i ~ /"securityCategory"/) {
                                                    cat=$(i+1); gsub(/"/, "", cat); count[cat]++
                                                }
                                            }
                                        } 
                                        END { 
                                            printf "<table width=\\"100%%\\" border=\\"0\\" cellspacing=\\"4\\" cellpadding=\\"0\\" style=\\"table-layout: fixed;\\"><tr>"
                                            for(c in count) {
                                                display = toupper(c); gsub(/-/, " ", display);
                                                # BGCOLOR + BORDER + GRADIENT = Rojo garantizado
                                                printf "<td bgcolor=\\"#7a1212\\" style=\\"background: linear-gradient(#7a1212, #7a1212); background-color: #7a1212 !important; border: 4px solid #7a1212; color: #ffffff !important; padding: 15px; border-radius: 6px; text-align: center; width: 50%%;\\">"
                                                printf "<div style=\\"font-size: 18px; font-weight: bold; color: #ffffff !important;\\">%d</div>", count[c]
                                                printf "<div style=\\"font-size: 10px; font-weight: bold; color: #ffffff !important;\\"> %s</div></td>", display
                                            }
                                            printf "</tr></table>"
                                        }'
                                        '''
                                        SONAR_SECURITY_HOTSPOTS = sh(
                                            script: "curl -s -u ${S_USER}:${S_PASS} '${SONAR_HOST_URL}api/hotspots/search?projectKey=${sonar_project_key}&ps=500' | ${awkScript}",
                                            returnStdout: true
                                        ).trim()
                                        def issuesResponse = sh(script: "curl -s -u ${SONAR_AUTH_TOKEN}: '${SONAR_HOST_URL}api/issues/search?componentKeys=${sonar_project_key}&resolved=false&severities=BLOCKER&types=CODE_SMELL&ps=100'", returnStdout: true).trim()
                                        def hotspotsResponse = sh(script: "curl -s -u ${S_USER}:${S_PASS} '${SONAR_HOST_URL}api/hotspots/search?projectKey=${sonar_project_key}&status=TO_REVIEW'", returnStdout: true).trim()                       
                                        SONAR_ISSUES_DETAILS = issuesResponse
                                        SONAR_HOTSPOTS_RAW = hotspotsResponse
                                    }
                                }
                            }
                        }
                    }
                }
                stage('Docker Scout Scan') {
                    when { expression { return manualBuild || continueBuild } }
                    steps {
                        container('docker-zima') {
                            script {
                                sh 'apk add --no-cache curl'
                                sh 'curl -sSfL https://raw.githubusercontent.com/docker/scout-cli/main/install.sh | sh -s -- -b /usr/local/bin'
                                withCredentials([usernamePassword(credentialsId: 'dockerhubCOACFD', usernameVariable: 'USER', passwordVariable: 'PASS')]) {
                                    sh "docker login -u ${USER} -p ${PASS}"
                                    echo "Extrayendo conteo mediante salida estándar..."
                                    def scoutRaw = sh(script: "docker-scout cves ${dockerImage.id}", returnStdout: true).trim()
                                    vcritical = sh(script: "echo '${scoutRaw}' | grep -oE '[0-9]+C' | sed 's/C//' | head -n1 || echo 0", returnStdout: true).trim()
                                    vhigh     = sh(script: "echo '${scoutRaw}' | grep -oE '[0-9]+H' | sed 's/H//' | head -n1 || echo 0", returnStdout: true).trim()
                                    vmedium   = sh(script: "echo '${scoutRaw}' | grep -oE '[0-9]+M' | sed 's/M//' | head -n1 || echo 0", returnStdout: true).trim()
                                    vlow      = sh(script: "echo '${scoutRaw}' | grep -oE '[0-9]+L' | sed 's/L//' | head -n1 || echo 0", returnStdout: true).trim()

                                    echo "Detección recuperada: C:${vcritical} H:${vhigh} M:${vmedium} L:${vlow}"

                                    SCOUT_DETAILS = sh(script: "docker-scout cves ${dockerImage.id} --format sarif", returnStdout: true).trim()
                                }
                            }
                        }
                    }
                }
                stage('Pipeline de Entrega (Push & Deploy)') {
                    stages { 
                        stage('push') {
                            when {
                                expression {
                                    return manualBuild || continueBuild
                                }
                            }
                            steps {
                                container('docker-zima') {
                                    script {
                                        docker.withRegistry('https://registry-1.docker.io', 'dockerhubCOACFD') {
                                                dockerImage.push()
                                                dockerImageLatest.push()
                                        }
                                    }
                                }
                            }
                        }
                        stage('deploy') {
                            when {
                                expression {
                                    return manualBuild || continueBuild
                                }
                            }
                            steps {
                                container('docker-kubectl') {
                                    script {
                                        kubeconfig(credentialsId: 'k8s-prod')  {
                                            sh "kubectl set image deployments/nginx-core-api-http nginx-core-api-http=coacfd/nginx-core_prod:3.0.${env.BUILD_ID} -ncores"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        stage('Finalizar Reporte') {
            when {
                expression {
                    return manualBuild || continueBuild
                }
            }
            steps {
                script {
                    generarReportePDF(SONAR_ISSUES_DETAILS, SONAR_HOTSPOTS_RAW, SCOUT_DETAILS)
                }
            }
        }
    }
    post {
        success {
            script {
                if (manualBuild || continueBuild) {
                    sendEmail('CORRECTO', vcritical, vhigh, vmedium, vlow, SONAR_BUGS, SONAR_VULNS, SONAR_SMELLS, SONAR_BLOCKERS, SONAR_HIGH_ISSUES, SONAR_SECURITY_HOTSPOTS, SONAR_STATUS)
                }
            }
        }
        failure {
            script {
                if (manualBuild || continueBuild) {
                    sendEmail('FALLIDO', vcritical, vhigh, vmedium, vlow, SONAR_BUGS, SONAR_VULNS, SONAR_SMELLS, SONAR_BLOCKERS, SONAR_HIGH_ISSUES, SONAR_SECURITY_HOTSPOTS, SONAR_STATUS)
                }
            }
        }
    }
}
