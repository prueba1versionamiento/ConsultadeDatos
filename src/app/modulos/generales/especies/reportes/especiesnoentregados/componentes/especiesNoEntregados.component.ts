import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-especies-no-entregados',
    templateUrl: 'especiesNoEntregados.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class EspeciesNoEntregadosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmodulo: LovModulosComponent;

    @ViewChild('especies', { static: false })
    public jasperEspecies: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public ltipoespecie: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: any = [];
    public lmodulos: SelectItem[] = [{ label: '...', value: null }];
    public lagenciarangos: SelectItem[] = [{ label: '...', value: null }];
    public lusuariorango: SelectItem[] = [{ label: '...', value: null }];
    public lmodulosfiltrado: SelectItem[] = [{ label: '...', value: null }];
    public paramModulosEspecie: number[];
    public paramTiposEspecie: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenEspecieRangoAgencia', 'TGENESPECIERANGOAGENCIA', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        //
    }

    actualizar() {
        //  super.actualizar();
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.valorinicial', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenTipoEspecie', 'nombre', 'ntipoespecie', 'i.pk.ccompania = t.pk.ccompania and i.pk.ctipoespecie = t.pk.ctipoespecie');

        consulta.cantidad = 30;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {

    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (resp.TGENESPECIERANGOAGENCIA && resp.cod == 'OK') {
            this.mcampos.ctipoespecie = resp.TGENESPECIERANGOAGENCIA[0].pk['ctipoespecie'];
        }
    }

    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        const mfiltromodulo = {};
        mfiltromodulo['pk.codigo'] = 'MODULO_ESPECIES_NO_ENTREGADAS';
        const consultaModulos = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltromodulo, null);
        this.addConsultaCatalogos('TGENPARAMETROSMODULO', consultaModulos, null, null);

        const mfiltrotiposespecie = {};
        mfiltrotiposespecie['pk.codigo'] = 'TIPO_ESPECIES_NO_ENTREGADAS';
        const consultaEspecies = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrotiposespecie, null);
        this.addConsultaCatalogos('TGENPARAMETROSESPECIE', consultaEspecies, null, null);

        const consultaModulo = super.crearConsulta('TgenModulo', 'Y', 't.nombre', {}, {});
        consultaModulo.cantidad = 50;
        this.addConsultaCatalogos('MODULO', consultaModulo, this.lmodulos, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }



    postQueryCatalogos(resp) {
        if (resp.TGENPARAMETROSMODULO) {
            this.paramModulosEspecie = resp.TGENPARAMETROSMODULO.texto.split(',').map(item => + item.trim());
            this.filtrarModulos();
        }

        if (resp.TGENPARAMETROSESPECIE) {
            this.paramTiposEspecie = resp.TGENPARAMETROSESPECIE.texto.split('|')
                .filter(p => p.includes('-')).map(p => {
                    const [value, label] = p.split('-');
                    return {
                        label: label,
                        value: +value
                    };
                });
        }

        if (resp.ESPECIERANGOS) {
            this.lagenciarangos = [
                { label: '...', value: null },
                ...resp.ESPECIERANGOS.map(element => ({
                    label: `${element.valorinicial} - ${element.valorfinal}`,
                    value: element.pk.cespecierango
                }))
            ];
        }

        if (resp.USUARIORANGO) {
            const controllista = new Set<string>();

            this.lusuariorango = [
                { label: '...', value: null },
                ...resp.USUARIORANGO.filter(element => {
                    if (controllista.has(element.cusuario)) {
                        return false;
                    }
                    controllista.add(element.cusuario);
                    return true;
                }).map(element => ({
                    label: `${element.cusuario} - ${element.mdatos.npersona}`,
                    value: element.cusuario
                }))
            ];
        }
    }

    consultarRangos(): any {
        this.mcampos.rango = null;
        this.mcampos.cusuarioespecie = null;

        this.lagenciarangos = [];
        this.lusuariorango = [];

        this.encerarConsultaCatalogos();

        const tipoespecie = this.paramTiposEspecie.find(item => item.value === this.mcampos.cmodulo);
        let ctipoespecie = tipoespecie.label;

        let filtro: any = {};
        filtro.pk_ctipoespecie = ctipoespecie;
        filtro.pk_csucursal = this.mcampos.sucinicio;
        filtro.pk_cagencia = this.mcampos.ageinicio;

        const consultaRangos = super.crearConsulta('TgenEspecieRangoAgencia', 'Y', 't.pk.cespecierango', filtro, {});
        consultaRangos.cantidad = 50;
        this.addConsultaCatalogos('ESPECIERANGOS', consultaRangos, null, null);

        this.ejecutarConsultaCatalogos();
    }


    consultarUsuarioRangos(): any {
        this.mcampos.cusuarioespecie = null;
        this.lusuariorango = [];

        this.encerarConsultaCatalogos();

        const tipoespecie = this.paramTiposEspecie.find(item => item.value === this.mcampos.cmodulo);
        let ctipoespecie = tipoespecie.label;

        let filtro: any = {};
        filtro.pk_ctipoespecie = ctipoespecie;
        filtro.pk_csucursal = this.mcampos.sucinicio;
        filtro.pk_cagencia = this.mcampos.ageinicio;
        filtro.pk_cespecierango = this.mcampos.rango;

        const consultusuario = super.crearConsulta('TgenEspecieRangoUsuario', 'Y', 't.pk.cespecierango', filtro, {});
        consultusuario.addSubqueryPorSentencia('select p.nombre from TperPersonaDetalle p where (p.pk.ccompania, p.pk.cpersona) = (select a.pk.ccompania, a.cpersona from TsegUsuarioDetalle a where a.pk.cusuario=t.cusuario)', 'npersona');
        consultusuario.cantidad = 50;
        this.addConsultaCatalogos('USUARIORANGO', consultusuario, null, null);
        this.ejecutarConsultaCatalogos();
    }





    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        componentehijo.lagenciastotal = pListaResp;

        this.componentehijo.mfiltrosigual.pk_csucursal = this.componentehijo.appService.dtoServicios.mradicacion.csucursal;
        this.componentehijo.mfiltrosigual.pk_cagencia = this.componentehijo.appService.dtoServicios.mradicacion.cagencia;
        this.componentehijo.fijarListaAgencias(this.componentehijo.mfiltrosigual.pk_csucursal);
    }

    fijarListaAgencias(csucursal: any) {
        this.mcampos.ageinicio = null;
        this.mcampos.cmodulo = null;
        this.mcampos.rango = null;
        this.mcampos.cusuarioespecie = null;
        this.lagencias = [];
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }

        if (this.formFiltros.valid) {
            this.consultar();
        }
    }

    public descargarReporte(): void {
        const modulovista = 5;
        const moduloplazo = 6;

        this.jasperEspecies.encerar();

        if (!this.estaVacio(this.mcampos.cmodulo)) {
            if (this.mcampos.cmodulo == modulovista) {
                this.jasperEspecies.nombreReporteJasper = '5/especies_libretas_no_entregadas.jasper';
            }

            if (this.mcampos.cmodulo == moduloplazo) {
                this.jasperEspecies.nombreReporteJasper = '6/especies_plazo_libretas_no_entregadas.jasper';
            }
        } else {
            this.mostrarMensajeError('SE REQUIERE SELECCIONAR MODULO PARA GENERAR EL REPORTE');
        }

        this.jasperEspecies.nombreArchivo = 'REPORTE ESPECIES Y LIBRETAS NO ENTREGADAS';

        if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
            this.jasperEspecies.parametros.csucursalreporte = this.mcampos.sucinicio;
        } else {
            this.mostrarMensajeError('SE REQUIERE SELECCIONAR LA SUCURSAL PARA GENERAR EL REPORTE');
        }
        if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
            this.jasperEspecies.parametros.cagenciaope = this.mcampos.ageinicio;
        } else {
            this.mostrarMensajeError('SE REQUIERE SELECCIONAR LA AGENCIA PARA GENERAR EL REPORTE');
        }

        if (!this.estaVacio(this.mcampos.rango)) {
            this.jasperEspecies.parametros.cespecierango = this.mcampos.rango;
        } else {
            this.mostrarMensajeError('SE REQUIERE SELECCIONAR EL RANGO PARA GENERAR EL REPORTE');
        }

        if (!this.estaVacio(this.mcampos.cusuarioespecie)) {
            this.jasperEspecies.parametros.cusuariorango = this.mcampos.cusuarioespecie
        } else {
            this.jasperEspecies.parametros.cusuariorango = '0';
        }

        const tipoespecie = this.paramTiposEspecie.find(item => item.value === this.mcampos.cmodulo);
        this.jasperEspecies.parametros.ctipoespecie = tipoespecie.label;

        this.jasperEspecies.generaReporteCore();
    }

    public actualizarTodasSucursales() {
        this.mcampos.sucinicio = null;
        this.mcampos.ageinicio = null;
    }

    filtrarModulos() {
        this.lmodulosfiltrado = this.lmodulos.filter(item => this.paramModulosEspecie.includes(item.value));
    }
}
