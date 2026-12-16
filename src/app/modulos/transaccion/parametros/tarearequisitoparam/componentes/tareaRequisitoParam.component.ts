import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { SelectItem } from 'primeng/api';
import { LovRequisitosComponent } from '@cima/modulos/transaccion/lov/requisitos/componentes/lov.requisitos.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-tarea-requisito-param',
    templateUrl: 'tareaRequisitoParam.html',
    standalone: true,
    imports: [SharedModule, LovRequisitosComponent]
})
export class TareaRequisitosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovModulosComponent, { static: false })
    private lovModulo: LovModulosComponent;

    @ViewChild(LovRequisitosComponent, { static: false })
    private lovRequisito: LovRequisitosComponent;

    public ltransaccion: SelectItem[] = [{ label: '...', value: null }];
    public lmodulo: SelectItem[] = [{ label: '...', value: null }];
    public ltramiteaux: SelectItem[] = [{ label: '...', value: null }];
    public ltareaAux: SelectItem[] = [{ label: '...', value: null }];

    ltransaccionAux: any = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TbpmRequisitosTareaParam', 'TBPMREQUISITOSTAREAPARAM', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    crearNuevo() {
        if (!this.estaVacio(this.mcampos.cmodulo) && !this.estaVacio(this.mcampos.ctramite) && !this.estaVacio(this.mfiltros.ctarea)) {
            super.crearNuevo();
            this.registro.activo = true;
            this.registro.ctarea = this.mfiltros.ctarea;
            this.registro.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            this.registro.fingreso = this.appService.dtoServicios.mradicacion.fcontable;
            this.registro.requerido = false;
            this.registro.subedocumento = false;
            this.registro.requiereverificacion = false;
        } else {
            this.mostrarMensajeError('CAMPO TAREA REQUERIDO');
        }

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
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.addSubqueryPorSentencia('select p.nombre from TdocTipoDocumento p where (p.pk.cmodelo, p.pk.ctipodocumento) = (select o.cmodelo, o.ctipodocumento from TbpmRequisitos o where o.pk = t.crequisito)', 'ntipodocumento');
        consulta.addSubqueryPorSentencia('select p.nombre from TbpmRequisitos p where p.pk = t.crequisito', 'npolitica');
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }


    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mcampos.cmodulo)) {
            this.mostrarMensajeError('CAMPO MÓDULO REQUERIDO');
            return false;
        }

        if (this.estaVacio(this.mcampos.ctramite)) {
            this.mostrarMensajeError('CAMPO TRÁMITE REQUERIDO');
            return false;
        }

        if (this.estaVacio(this.mfiltros.ctarea)) {
            this.mostrarMensajeError('CAMPO TAREA REQUERIDO');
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
    }

    mostrarLovModulo(): void {
        this.lovModulo.isBpm = true;
        this.lovModulo.showDialog();
        if (!this.lovModulo.consulto) {
            this.lovModulo.consultar();
        }
    }

    fijarLovModuloSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.nmodulo = reg.registro.nombre;
            this.registro.cmodulo = reg.registro.pk;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaTdocTransaccion = super.crearConsulta("TdocTipoTransaccion", "Y", "t.pk", null, null, null);
        consultaTdocTransaccion.addSubqueryPorSentencia(`select p.nombre from TdocTipoDocumento p where p.pk.cmodelo =t.cmodelo and  p.pk.ctipodocumento = t.ctipodocumento`, 'ntransaccion');
        consultaTdocTransaccion.cantidad = 100;
        this.addConsultaCatalogos("DOCTRANSACCION", consultaTdocTransaccion, this.ltransaccion, null, "pk");

        const consultaModulo = super.crearConsulta('TgenModulo', 'Y', 't.nombre', null, { "pk": "in (select b.cmodulo from TbpmBaseConocimiento b)" }, null);
        consultaModulo.cantidad = 30;
        this.addConsultaCatalogos('LMODULOS', consultaModulo, this.lmodulo, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {

        let ldoctransaccion = resp.DOCTRANSACCION;
        if (ldoctransaccion) {
            this.ltransaccionAux = ldoctransaccion;
            ldoctransaccion.forEach(item => {
                this.ltransaccion.push({
                    label: item.mdatos.ntransaccion,
                    value: item.pk,
                });
            });
        }
    }

    onChangeModulo() {
        this.mcampos.ctramite = null;
        this.mfiltros.ctarea = null;
        this.consultarCatalogoTramite();
    }

    /* consulta lista de tramites segun el modulo para el mfiltros*/
    consultarCatalogoTramite(): any {
        this.encerarConsultaCatalogos();

        const consultaTipoTran = super.crearConsulta('TbpmTramiteParam', 'Y', 't.nombre', { "cmodulo": this.mcampos.cmodulo }, null, null);
        consultaTipoTran.cantidad = 100;
        this.addConsultaCatalogos('LTRAMITE', consultaTipoTran, this.ltramiteaux, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }


    onChangeTramite() {
        this.mfiltros.ctarea = null;
        this.consultarCatalogoTarea();
    }


    /* consulta lista de tramites segun el modulo para el mfiltros*/
    consultarCatalogoTarea(): any {
        this.encerarConsultaCatalogos();

        let filtro: any = {};
        filtro.cmodulo = this.mcampos.cmodulo;
        filtro.ctramite = this.mcampos.ctramite;

        const consultaTipoTran = super.crearConsulta('TbpmTareaParam', 'Y', 't.nombre', filtro, null, null);
        consultaTipoTran.cantidad = 100;
        this.addConsultaCatalogos('LTAREA', consultaTipoTran, this.ltareaAux, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    /* LOV REQUISITO */
    mostrarLovRequisito(): void {
        this.lovRequisito.showDialog();
        this.lovRequisito.consultar();
    }

    fijarLovRequisitoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.ntipodocumento = !this.estaVacio(reg.registro.mdatos.ntipodocumento) ? reg.registro.mdatos.ntipodocumento : reg.registro.nombre;
            this.registro.crequisito = reg.registro.pk;
        }
    }

}
