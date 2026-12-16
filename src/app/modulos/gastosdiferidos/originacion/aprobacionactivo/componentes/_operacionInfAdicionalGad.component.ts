import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovCatalogosDetalleComponent } from '@cima/modulos/generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-activo-inf-adicional-gad',
    template: `<app-lov-catalogos-detalle (eventoCliente)=fijarLovCatalogosSelec($event)></app-lov-catalogos-detalle>`,
    standalone: true,
    imports: [SharedModule, LovCatalogosDetalleComponent],
})
export class OperacionInfAdicionalGadComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    operacion: BaseComponent;

    @ViewChild(LovCatalogosDetalleComponent, { static: false })
    private lovCatalogosDetalle: LovCatalogosDetalleComponent;

    public lclasecredito: SelectItem[] = [{ label: '...', value: null }];

    public regcatalogoselect: any = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgadOperacionInfAdicional', 'TGADOPERACIONINFADICIONAL', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();

        this.camposdinamicos = true;
        this.mcampos.camposfecha.valor = null;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {

    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ncatalogo', 'i.pk.ccatalogo = t.valorccatalogo and i.pk.cdetalle = t.valorcdetalle');
        consulta.cantidad = 100;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {

    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (!this.estaVacio(this.operacion.registro) && !this.estaVacio(this.operacion.registro.mdatos) && !this.estaVacio(this.operacion.registro.mdatos.ctipoproductocampo)) {
            this.mcampos.cmodulo = this.operacion.registro.cmodulo;
            this.mcampos.cproducto = this.operacion.registro.cproducto;
            this.mcampos.ctipoproductocampo = this.operacion.registro.mdatos.ctipoproductocampo;
        }
        this.consultarCampos();
    }

    grabar(): void {

    }

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    consultarCampos(): any {
        this.encerarConsultaCatalogos();

        if (this.estaVacio(this.mcampos.ctipoproductocampo)) {
            this.mostrarMensajeError('TIPO DE PRODUCTO NO ENVIADO PARA CONSULTAR CAMPOS ADICIONALES');
            return;
        }

        const mfiltrosCampos: any = { pk_cmodulo: this.mcampos.cmodulo, pk_cproducto: this.mcampos.cproducto, pk_ctipoproducto: this.mcampos.ctipoproductocampo };
        const consultaCampos = super.crearConsulta('TgadTipoProductoCampo', 'Y', 't.orden', mfiltrosCampos, {});
        consultaCampos.cantidad = 50;
        this.addConsultaCatalogos('CAMPOSTIPOACTIVO', consultaCampos, null, this.llenaListaCampos, null, this.componentehijo, false);

        this.ejecutarConsultaCatalogos();
    }

    public llenaListaCampos(pLista: any, pListaResp, campopk = 'pk', agregaRegistroVacio = true, componentehijo = null): any {
        componentehijo.manejaRespuestaCampos(pListaResp);
    }

    public manejaRespuestaCampos(pListaResp: any) {
        if (this.operacion.registro.esnuevo) {
            while (this.lregistros.length > 0) {
                this.selectRegistro(this.lregistros.pop());
                this.eliminar();
            }
        }

        const lcampos = pListaResp;
        for (const itemcampo of lcampos) {
            if (this.existeCampoInfAdicional(itemcampo)) {
                continue;
            }

            this.crearNuevo();
            this.registro.pk.ccampo = itemcampo.pk;

            this.registro.tipodatoccatalogo = itemcampo.tipodatoccatalogo;
            this.registro.tipodatocdetalle = itemcampo.tipodatocdetalle;
            this.registro.nombre = itemcampo.nombre;
            this.registro.longitud = itemcampo.longitud;
            this.registro.requerido = itemcampo.requerido;
            this.registro.valorccatalogo = itemcampo.ccatalogo;
            this.registro.orden = itemcampo.orden;
            this.selectRegistro(this.registro);
            this.actualizar();
        }
    }

    existeCampoInfAdicional(itemcampo) {
        let existe = false;
        for (const reg of this.lregistros) {
            if (reg.pk.ccampo === itemcampo.pk) {
                existe = true;
                break;
            }
        }

        return existe;
    }

    /**Muestra lov de catalogos detalle */
    mostrarLovCatalogos(reg: any): void {
        this.regcatalogoselect = reg;
        this.lovCatalogosDetalle.mdesabilitaFiltros['pk_ccatalogo'] = true;
        this.lovCatalogosDetalle.mfiltros.pk_ccatalogo = this.regcatalogoselect.valorccatalogo;

        if (!this.lovCatalogosDetalle.consulto) {
            this.lovCatalogosDetalle.consultar();
        }
        this.lovCatalogosDetalle.showDialog();
    }

    /**Retorno de lov de catalogos detalle */
    fijarLovCatalogosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.regcatalogoselect.valorccatalogo = reg.registro.pk.ccatalogo;
            this.regcatalogoselect.valorcdetalle = reg.registro.pk.cdetalle;
            this.regcatalogoselect.mdatos.ncatalogo = reg.registro.nombre;
        }
    }

}
