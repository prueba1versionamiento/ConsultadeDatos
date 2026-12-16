import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { InfoEspecieComponent } from './_infoEspecie.component';
import { InfoGeneralComponent } from './_infoGeneral.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-especiefalsificada',
    templateUrl: 'especieFalsificada.html',
    standalone: true,
    imports: [SharedModule, FileUploadModule, InfoEspecieComponent, InfoGeneralComponent, LovPersonasComponent, JasperModule],
})
export class EspecieFalsificadaComponent extends BaseComponent implements OnInit {

    @ViewChild(InfoEspecieComponent, { static: true })
    private infoEspecieComponent: InfoEspecieComponent;

    @ViewChild(InfoGeneralComponent, { static: true })
    private infoGeneralComponent: InfoGeneralComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('repregciv', { static: false })
    public reporte: JasperComponent;

    public parametros: any;
    public mostrarDialogoReporte = false;
    public datosReporte: any;
    fechaFormulario: any;
    nombreReporte: string;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CREAESPECIEFALSIFICADA', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.infoEspecieComponent.ngOnInit();
        this.infoGeneralComponent.ngOnInit();
        this.consultarCatalogos();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.infoGeneralComponent.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'FORMULARIOBF';
        const consultaParam = super.crearConsulta('TcajParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('FORMULARIOBF', consultaParam, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (resp.cod != "OK") {
            return;
        }
        if (!this.estaVacio(resp.FORMULARIOBF)) {
            this.fechaFormulario = resp.FORMULARIOBF.numero;
        }
    }

    public consultarPersonaTenedor() {
        this.rqConsulta.cpersona = this.mcampos.cpersona;
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTADATOSINSTITUCION';
        super.consultar();
    }

    public consultarPersonaInstitucion() {
        this.rqConsulta.csucursal = this.appService.dtoServicios.mradicacion['csucursal'];
        this.rqConsulta.cagencia = this.appService.dtoServicios.mradicacion['cagencia'];
        this.rqConsulta.cpersonafuncionario = this.appService.dtoServicios.mradicacion['cp'];
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTADATOSINSTITUCION';
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod != "OK") {
            return;
        }
        this.infoGeneralComponent.postQuery(resp);
        this.infoEspecieComponent.postQuery(resp);
    }
    // Fin CONSULTA *********************

    eliminar() {
        super.eliminar();
    }

    validaGrabar() {
        return true;
    }

    grabar(): void {
        if (this.grabo) {
            this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
            return;
        }
        this.rqMantenimiento.mdatos.datosinstitucion = this.infoGeneralComponent.mcampos;
        this.rqMantenimiento.mdatos.datostenerdor = this.infoGeneralComponent.mcampos;
        this.rqMantenimiento.mdatos.listabilletes = this.infoEspecieComponent.lregistros;
        super.grabar();
    }

    public postCommit(resp: any) {
        if (resp.cod !== "OK") {
            return;
        }
        this.infoGeneralComponent.postCommit(resp);
        this.infoEspecieComponent.postCommit(resp);
        this.datosReporte = resp
        this.mostrarDialogoReporte = true;
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.infoGeneralComponent.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.consultar();
            this.infoGeneralComponent.consultarPersonaTenedor();
        }
    }

    descargarFormulario(): void {
        if (this.fechaactualinteger >= this.fechaFormulario) {
            this.descargarFormularioNuevo();
        } else {
            this.descargarReporteBilletesFalso();
        }
    }

    descargarReporteBilletesFalso(): void {
        this.reporte.nombreReporteJasper = '4/especiesmonetariasfalsificadas.jasper';
        this.reporte.nombreArchivo = 'FORMULARIO_BILLETES_FALSOS';
        // Agregar parametros
        this.reporte.parametros.NUMEROESPECIE = this.datosReporte.numeroEspecie;
        this.reporte.parametros.CREGISTROBF = this.datosReporte.cregistrobf;
        this.reporte.generaReporteCore();
    }

    descargarFormularioNuevo(): void {
        this.reporte.nombreReporteJasper = '4/formularioespecies.jasper';
        this.reporte.nombreArchivo = 'FORMULARIO_RETENCION_ESPECIES_PRESUNTAMENTE_FALSAS';
        // Agregar parametros
        this.reporte.parametros.cregistrobf = this.datosReporte.cregistrobf;
        this.reporte.parametros.numeroespecie = this.datosReporte.numeroEspecie;
        this.reporte.generaReporteCore();
    }
}
