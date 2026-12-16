import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-catalogo-producto',
    templateUrl: 'catalogoproducto.html',
    imports: [SharedModule, LovPersonasComponent]
})
export class CatalogoProductoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperCatalogoProductos', 'CATALOGOPRODUCTOS', false, true);
        this.componentehijo = this;
    }

    ltipoitemTotal = [];
    ltipoitem: SelectItem[] = [{ label: '...', value: null }];

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    crearNuevo() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
            return false;
        }
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.pk.cpersona = this.mcampos.cpersona;
        this.registro.mdatos.npersona = this.mcampos.npersona;
    }

    actualizar() {
        super.actualizar();
        let tipoItem = this.ltipoitemTotal.find(item => item.pk == this.registro.pk.ctipoitem);
        if (tipoItem) {
            this.registro.mdatos.tipoproducto = tipoItem.descripcion;
        }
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
    public ejecutarCons(event) {
        this.consultar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 20;
        consulta.addSubquery('TperTipoItemInventario', 'descripcion', 'tipoproducto', 'i.pk = t.pk.ctipoitem');
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
            return false;
        }
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        // en bases de datos Oracle indica que se ha violado una restricción de integridad y estos registros de producto aun tienen relacion con algun negocio
        if (resp['cod'] == "2292") {

            setTimeout(() => {
                this.limpiarMensajes();
                this.mostrarMensajeError('EL PRODUCTO NO SE PUEDE ELIMINAR. PRIMERO VERIFIQUE QUE EL PRODUCTO NO ESTE REGISTRADO EN ALGUN NEGOCIO');
            }, 800);
        }
    }

    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipoactividad = "E";
        this.lovPersonas.showDialog();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaCatalogo = super.crearConsulta("TperTipoItemInventario", "Y", "t.pk", null, { pk: ' not in (\'G\')' });
        consultaCatalogo.cantidad = 20;
        this.addConsultaCatalogos("TPERTIPOITEMINVENTARIO", consultaCatalogo, null, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (!this.estaVacio(resp.TPERTIPOITEMINVENTARIO)) {
            this.ltipoitem = [];
            this.ltipoitemTotal = resp.TPERTIPOITEMINVENTARIO;
            this.ltipoitemTotal.forEach(reg => {
                this.ltipoitem.push({ value: reg.pk, label: reg.descripcion });
            });
            this.ltipoitem.unshift({ label: '...', value: null });
        }
    }



    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mfiltros.pk_cpersona = reg.registro.cpersona;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.consultar();
        }
    }

}
