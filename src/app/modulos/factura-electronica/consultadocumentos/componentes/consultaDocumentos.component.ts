import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-consulta-docs',
    templateUrl: 'consultaDocumentos.html',
    standalone: true,
    imports: [SharedModule],
})
export class ConsultaDocumentosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lsuculov: SelectItem[] = [{ label: '...', value: null }];

    public fini;

    public ffin;

    public fcontable: string;

    public todos = false;

    public tipoprocesado: SelectItem[];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TfelDocumento', 'TFELDOCUMENTO', false, false);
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
        this.tipoprocesado.push({ label: 'Autorizados', value: true });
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
        if (this.mcampos.procesado) {
            this.entityBean = 'TfelDocumentoProcesado';
        } else {
            this.entityBean = 'TfelDocumento';
        }
        // this.acumularmensajes = acumulamsg;
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.freal', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania=t.pk.ccompania and i.pk.csucursal=t.csucursal');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ntipodocumento', 'i.pk.ccatalogo=t.tipodocumentoccat and i.pk.cdetalle=t.tipodocumentocdet');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestadosri', 'i.pk.ccatalogo=t.estadosriccat and i.pk.cdetalle=t.estadosricdet');

        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        delete this.mfiltrosesp.femision;
        if (!this.estaVacio(this.fini) && this.estaVacio(this.ffin)) {
            this.ffin = this.fini;
        }
        if (!this.estaVacio(this.ffin) && this.estaVacio(this.fini)) {
            this.fini = this.ffin;
        }
        if (!this.estaVacio(this.ffin) && !this.estaVacio(this.fini)) {
            this.mfiltrosesp.femision = 'between ' + this.fechaToInteger(this.fini) + ' and ' + this.fechaToInteger(this.ffin);
        }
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
        super.grabar();
    }

    public postCommit(resp: any) {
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

    public verRide(reg) {
        this.consultarImagenes(reg);
    }

    consultarImagenes(reg) {
        this.registro = reg;
        this.encerarConsultaImagenes();
        this.addConsultaImagen('carchivoride', this.registro.cride);
        this.ejecutarConsultaImagenes();
    }

    public postQueryImagenes(resp: any) {
        this.descargarBytes(resp['imagenes']['carchivoride'], 'pdf', this.registro.pk);
    }
}
