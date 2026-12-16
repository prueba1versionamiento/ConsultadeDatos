import { ConsultaComprobantesErroresComponent } from './_consultaComprobantesErrores.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { ComprobantesComponent } from './_comprobante.component';
import { ComprobantesProcesadosComponent } from './_comprobanteProcesado.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-consulta-comprobantes',
    templateUrl: 'consultaComprobantes.html',
    standalone: true,
    imports: [SharedModule, JasperModule, ConsultaComprobantesErroresComponent, ComprobantesProcesadosComponent, ComprobantesComponent]
})
export class ConsultaComprobantesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(ConsultaComprobantesErroresComponent, { static: true })
    comprobanteErrores: ConsultaComprobantesErroresComponent;

    @ViewChild('comprobante', { static: false })
    comprobante: ComprobantesComponent;

    @ViewChild('comprobanteProcesado', { static: false })
    comprobanteProcesado: ComprobantesProcesadosComponent;

    @ViewChild('reporteride', { static: false })
    public reporteride: JasperComponent;

    public lsucursal: SelectItem[] = [{ label: '...', value: null }];

    public lmodulos: SelectItem[] = [{ label: '...', value: null }];

    public fini;

    public ffin;

    public fcontable: string;

    public todos = false;

    public tipoprocesado: SelectItem[];

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'COMPROBANTES', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.crearNuevo();
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.mcampos.procesado = true;

        this.tipoprocesado = [];
        this.tipoprocesado.push({ label: 'Procesados', value: true });
        this.tipoprocesado.push({ label: 'Pendientes', value: false });
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.fijarFiltrosConsulta();

        const conComprobante = this.comprobante.crearDtoConsulta();
        this.addConsultaPorAlias(this.comprobante.alias, conComprobante);

        const conComprobanteProc = this.comprobanteProcesado.crearDtoConsulta();
        this.addConsultaPorAlias(this.comprobanteProcesado.alias, conComprobanteProc);

        super.consultar();
    }

    public fijarFiltrosConsulta() {
        delete this.comprobante.mfiltrosigual.cmodulo;
        delete this.comprobanteProcesado.mfiltrosigual.cmodulo;

        delete this.comprobante.mfiltrosigual.csucursal;
        delete this.comprobanteProcesado.mfiltrosigual.csucursal;

        delete this.comprobante.mfiltrosesp.fcomprobante;
        delete this.comprobanteProcesado.mfiltrosesp.fcomprobante;

        delete this.comprobante.mfiltrosigual.numdocumento;
        delete this.comprobanteProcesado.mfiltrosigual.numdocumento;

        if (!this.estaVacio(this.mcampos.csucursal)) {
            this.comprobante.mfiltrosigual.csucursal = this.mcampos.csucursal;
            this.comprobanteProcesado.mfiltrosigual.csucursal = this.mcampos.csucursal;
        }

        if (!this.estaVacio(this.mcampos.cmodulo)) {
            this.comprobante.mfiltrosigual.cmodulo = this.mcampos.cmodulo;
            this.comprobanteProcesado.mfiltrosigual.cmodulo = this.mcampos.cmodulo;
        }

        if (!this.estaVacio(this.fini) && this.estaVacio(this.ffin)) {
            this.ffin = this.fini;
        }
        if (!this.estaVacio(this.ffin) && this.estaVacio(this.fini)) {
            this.fini = this.ffin;
        }

        if (!this.estaVacio(this.ffin) && !this.estaVacio(this.fini)) {
            this.comprobante.mfiltrosesp.fcomprobante = 'between ' + this.fechaToInteger(this.fini) + ' and ' + this.fechaToInteger(this.ffin);
            this.comprobanteProcesado.mfiltrosesp.fcomprobante = 'between ' + this.fechaToInteger(this.fini) + ' and ' + this.fechaToInteger(this.ffin);
        }

        if (!this.estaVacio(this.mcampos.numdocumento)) {
            this.comprobante.mfiltrosigual.numdocumento = this.mcampos.numdocumento;
            this.comprobanteProcesado.mfiltrosigual.numdocumento = this.mcampos.numdocumento;
        }

        if (!this.estaVacio(this.mcampos.identificacioncontribuyente)) {
            this.comprobante.mfiltros.identificacioncontribuyente = this.mcampos.identificacioncontribuyente;
            this.comprobanteProcesado.mfiltros.identificacioncontribuyente = this.mcampos.identificacioncontribuyente;
        }
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.comprobante.postQuery(resp);
        this.comprobanteProcesado.postQuery(resp);
    }

    grabar(): void {
        super.grabar();
    }

    public postCommit(resp: any) {
        if (resp.cod == 'OK') {
            this.consultar();
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consModulos = super.crearConsulta('TgenModulo', 'Y', 't.nombre', null, { pk: 'in(6,17)' }, null);
        consModulos.cantidad = 50;
        this.addConsultaCatalogos('MODULOS', consModulos, this.lmodulos, super.llenaListaCatalogo, 'pk', this.componentehijo, true);

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursal, super.llenaListaCatalogo, 'pk.csucursal', this.componentehijo, true);

        this.ejecutarConsultaCatalogos();
    }

    public llenarSucursales(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio);
    }

    mostrarDialogErrores(reg: any): void {
        this.comprobanteErrores.ccomprobante = reg.pk;
        this.comprobanteErrores.mcampos.ntipodocumento = reg.mdatos.ntipodocumento;
        this.comprobanteErrores.consultar();
        this.comprobanteErrores.showDialog();
    }

    descargarRide(reg): void {
        let rqConsulta: any = new Object();
        rqConsulta.mdatos = {};
        rqConsulta.CODIGOCONSULTA = 'GENERARIDE';
        rqConsulta.ccomprobante = reg.pk;

        this.reporteride.nombreArchivo = "COMPROBANTES ELECTRONICOS";
        this.reporteride.generaReporteCoreConsulta(rqConsulta);
    }

    anularComprobante(reg) {
        this.confirmationService.confirm({
            message: 'Está seguro que desea anular el comprobante electrónico?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.rqMantenimiento.ccomprobante = reg.pk;
                this.grabar();
            }
        });
    }
}
