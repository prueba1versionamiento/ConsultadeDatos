import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

//import { AppComponent } from '@cima/app.component';
//import { ReturnStatement } from '@angular/compiler';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-rangos-especie-usuarios',
    templateUrl: 'anulaRangoEspecieUsuarios.html',
    standalone: true,
    imports: [SharedModule, LovModulosComponent],
})
export class AnulaRangoEspecieUsuariosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmodulo: LovModulosComponent;

    public ltipoespecie: SelectItem[] = [{ label: '...', value: null }];
    public lrangoespecieusuario: any = [];

    public rangousuarioseleccionado: any = null;

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, 'TgenEspecieControl', 'TGENESPECIECONTROL', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        // super.crearNuevo();
    }

    actualizar() {
        // super.actualizar();
    }

    eliminar() {
        // super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta('TgenEspecieControl', 'Y', 't.numespecie', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ncatalogo', 'i.pk.ccatalogo = 9484 and i.pk.cdetalle = t.cdetalleestadoautorizacion');
        consulta.cantidad = 30;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosesp.cdetalleestadoautorizacion = `in('ANU','PEN')`;
    }


    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    public consultarControlUsuario() {
        if (!this.estaVacio(this.rangousuarioseleccionado)) {
            this.mfiltrosigual.ccompania = this.rangousuarioseleccionado.pk.ccompania;
            this.mfiltrosigual.csucursal = this.rangousuarioseleccionado.pk.csucursal;
            this.mfiltrosigual.cagencia = this.rangousuarioseleccionado.pk.cagencia;
            this.mfiltrosigual.ctipoespecie = this.rangousuarioseleccionado.pk.ctipoespecie;
            this.mfiltrosigual.cusuario = this.rangousuarioseleccionado.cusuario;

            this.mfiltrosigual.cespecierango = this.rangousuarioseleccionado.pk.cespecierango;
            this.mfiltrosigual.cespecierangoagencia = this.rangousuarioseleccionado.pk.cespecierangoagencia;
            this.mfiltrosigual.cespecierangousuario = this.rangousuarioseleccionado.pk.cespecierangousuario;
            this.consultar();
        }
    }


    grabar(): void {
        if (Number(this.rqMantenimiento.valorinicial) > this.rqMantenimiento.valorfinal) {
            this.mostrarMensajeError('EL VALOR INICIAL DEBE SER MENOR O IGUAL AL VALOR FINAL');
            return;
        }

        this.mostrarDialogoGenerico = false;

        this.rqMantenimiento.cespecierango = this.mfiltrosigual.cespecierango;
        this.rqMantenimiento.cespecierangoagencia = this.mfiltrosigual.cespecierangoagencia;
        this.rqMantenimiento.cespecierangousuario = this.mfiltrosigual.cespecierangousuario;
        this.rqMantenimiento.cespeciecsucursal = this.mfiltrosigual.csucursal;
        this.rqMantenimiento.cespeciecagencia = this.mfiltrosigual.cagencia;
        this.rqMantenimiento.cespeciecusuario = this.mfiltrosigual.cusuario;
        this.rqMantenimiento.ctipoespecie = this.mfiltrosigual.ctipoespecie;

        this.appService.dtoServicios.ejecutarRestMantenimiento(this.rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: (resp) => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod === 'OK') {
                        this.rqMantenimiento.valorinicial = null;
                        this.rqMantenimiento.valorfinal = null;
                        this.rqMantenimiento.comentario = null;

                        if (!this.estaVacio(resp.msgusu)) {
                            this.alertService.mostrarAlerta(resp.msgusu, true);
                        } else {
                            this.alertService.mostrarAlerta('ESPECIE(S) ANULADA(S)', true);
                        }

                        if (!this.estaVacio(resp.requiereautorizacion) && resp.requiereautorizacion) {
                            this.mostrarMensajeSuccess('SE HA GENERADO UN REQUERIMIENTO DE AUTORIZACIÓN PARA LA ANULACIÓN DE LA(S) ESPECIE(S)');
                        }

                        this.enproceso = false;
                        this.consultar();
                    }
                },
                error: (error) => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

    }

    mostrarLovModulo(): void {
        this.lovmodulo.showDialog();
    }

    fijarLovModulo(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cmodulo = reg.registro.pk;
            this.mcampos.nmodulo = reg.registro.nombre;
            this.mfiltrosigual.ctipoespecie = null;
            this.rangousuarioseleccionado = null;
            this.lrangoespecieusuario = [];

            if (this.ltipoespecie.length > 1) {
                this.ltipoespecie = [{ label: '...', value: null }];
            }

            this.consultarCatalogosTipoEspecie();
        }
    }

    mostrarAnularEspecies() {
        if (this.estaVacio(this.rangousuarioseleccionado)) {
            this.mostrarMensajeError('ESCOGER EL RANGO DE ESPECIES A ANULAR');
            return;
        }

        this.mostrarDialogoGenerico = true;
    }

    consultarCatalogosTipoEspecie(): void {
        if (this.estaVacio(this.mcampos.cmodulo)) {
            this.mostrarMensajeError('MODULO REQUERIDO');
            return;
        }
        this.lregistros = [];

        this.encerarConsultaCatalogos();

        const mfiltroEspecie = { pk_ccompania: this.appService.dtoServicios.mradicacion.ccompania, cmodulo: this.mcampos.cmodulo };
        const consTipoEspecie = super.crearConsulta('TgenTipoEspecie', 'Y', 't.nombre', null, null, mfiltroEspecie);
        consTipoEspecie.cantidad = 2000;
        this.addConsultaCatalogos('TIPOESPECIE', consTipoEspecie, this.ltipoespecie, super.llenaListaCatalogo, 'pk.ctipoespecie');

        this.ejecutarConsultaCatalogos();
    }

    consultarCatalogosRangoEspecie(): void {
        if (this.estaVacio(this.mcampos.cmodulo)) {
            this.mostrarMensajeError('MODULO REQUERIDO');
            return;
        }

        if (this.estaVacio(this.mfiltrosigual.ctipoespecie)) {
            this.mostrarMensajeError('TIPO DE ESPECIE REQUERIDO');
            return;
        }

        this.lrangoespecieusuario = [];
        this.encerarConsultaCatalogos();

        const mfiltroEspecie: any = {};
        mfiltroEspecie.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        mfiltroEspecie.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        mfiltroEspecie.pk_csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        mfiltroEspecie.pk_cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        mfiltroEspecie.pk_ctipoespecie = this.mfiltrosigual.ctipoespecie;

        const consTipoEspecie = super.crearConsulta('TgenEspecieRangoUsuario', 'Y', 't.valorinicial', null, null, mfiltroEspecie);
        consTipoEspecie.cantidad = 2000;
        this.addConsultaCatalogos('RANGOESPECIEUSUARIO', consTipoEspecie, this.lrangoespecieusuario, null, null);

        this.ejecutarConsultaCatalogos();
    }

    public postQueryCatalogos(resp) {
        // this.lrangoespecie = [{ label: '...', value: null }];
        let lrespuesta = resp.RANGOESPECIEUSUARIO;
        if (!this.estaVacio(lrespuesta)) {

            this.lrangoespecieusuario = [{ nombrerango: '...', value: null }];
            for (const item of lrespuesta) {
                item['nombrerango'] = item['valorinicial'] + '-' + item['valorfinal'];
                this.lrangoespecieusuario.push({ nombrerango: item['nombrerango'], value: item });
            }
        }
    }
}
