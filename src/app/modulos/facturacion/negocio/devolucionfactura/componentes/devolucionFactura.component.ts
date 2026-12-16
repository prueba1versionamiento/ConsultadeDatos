import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Archivo, BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem, ConfirmationService } from 'primeng/api';
import { DetalleComponent } from './_detalle.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-fact-dev',
    templateUrl: 'devolucionFactura.html',
    standalone: true,
    imports: [SharedModule, DetalleComponent],
})
export class DevolucionFacturaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('detalle', { static: false })
    detalle: DetalleComponent;

    public lsuculov: SelectItem[] = [{ label: '...', value: null }];

    public fini;

    public ffin;

    public fcontable: string;

    public todos = false;

    public archivoFirma: Archivo;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TfacFactura', 'CABECERA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.crearNuevo();
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.fini = this.fechaactual;
        this.ffin = this.fechaactual;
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

        this.detalle.mfiltrosigual.pk_cfactura = this.registro.pk;
        this.detalle.consultar();
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.freal', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania=t.pk.ccompania and i.pk.csucursal=t.csucursal');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo=t.estadoccat and i.pk.cdetalle=t.estadocdet');
        consulta.addSubquery('TfacPuntoEmision', 'numpuntoemision', 'numpuntoemision', 'i.pk=t.cpuntoemision');
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.cmodulo=t.cmoduloorg and i.pk.ctransaccion=t.ctransaccionorg');
        consulta.addSubquery('TfelDocumentoProcesado', 'cride', 'cride', 'i.pk=t.claveaccesosri');

        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        delete this.mfiltrosesp.ffactura;
        if (!this.estaVacio(this.fini) && this.estaVacio(this.ffin)) {
            this.ffin = this.fini;
        }
        if (!this.estaVacio(this.ffin) && this.estaVacio(this.fini)) {
            this.fini = this.ffin;
        }
        if (!this.estaVacio(this.ffin) && !this.estaVacio(this.fini)) {
            this.mfiltrosesp.ffactura = 'between ' + this.fechaToInteger(this.fini) + ' and ' + this.fechaToInteger(this.ffin);
        }
        this.mfiltrosigual.estadocdet = 'EMI';
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = [];
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsuculov, this.llenarSucursales, 'pk.csucursal', this.componentehijo, true);

        this.ejecutarConsultaCatalogos();
    }

    public llenarSucursales(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio);
    }

    public devolucionCompleta(reg) {
        this.confirmationService.confirm({
            message: 'Está seguro?',
            header: 'Confirmación Devolución Completa',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.rqMantenimiento.tipo = 'T';
                this.rqMantenimiento.ccomprobante = reg.pk;
                this.grabar();
            }
        });
    }
}
