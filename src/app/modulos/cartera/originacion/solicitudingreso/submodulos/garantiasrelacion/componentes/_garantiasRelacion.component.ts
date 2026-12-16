import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovOperacionGarComponent } from '@cima/modulos/garantias/lov/operacion/componentes/lov.operacionGar.component';
import { SolicitudComponent } from '../../datosgenerales/componentes/_solicitud.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DatosComponent } from '../../datosgenerales/componentes/_datos.component';

const TIPO_GARANTIA_FOGEPS = 'A16';

@Component({
    selector: 'app-garantias-relacion',
    templateUrl: '_garantiasRelacion.html',
    standalone: true,
    imports: [SharedModule, LovOperacionGarComponent]
})
export class GarantiasRelacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperacionGarComponent, { static: false })
    private lovGarantias: LovOperacionGarComponent;

    @Input()
    solicitud: SolicitudComponent;

    @Input()
    datos: DatosComponent;

    public ltipogarantia: SelectItem[] = [{ label: '...', value: null }];

    public ltipobientotal: SelectItem[] = [{ label: '...', value: null }];

    public ltipobien: SelectItem[] = [{ label: '...', value: null }];

    public ltipogarantias: any = [];

    public ltarifariogarantia: any = [];

    public lcoberturagarantiacobro: SelectItem[] = [];

    public ctipogarantia: string = '';

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarSolicitudGarantia', 'TCARSOLICITUDGARANTIA', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        super.crearNuevo();
        this.registro.pk.csolicitud = this.mfiltros.pk_csolicitud;
    }

    actualizar() {
        if (this.solicitud.registro.cproducto == 1 && this.solicitud.registro.ctipoproducto == 11) { // validacion RANDI B2B
            if (this.lregistros.length >= 1) {
                this.mostrarMensajeError('CRÉDITO RANDI B2B SOLO PERMITE ASOCIAR UNA GARANTÍA');
                return;
            }
        }
        super.actualizar();
        this.generarOrdenIngresoGarantias();
    }

    generarOrdenIngresoGarantias() {
        let i = 1;
        for (const item of this.lregistros) {
            this.selectRegistro(item);
            this.registro.orden = i;
            super.actualizar();
            i++;
        }
    }

    eliminar() {
        super.eliminar();
        this.generarOrdenIngresoGarantias();

        if (this.datos && this.registro.mdatos.ctipogarantia === TIPO_GARANTIA_FOGEPS) {
            this.datos.registro.montofogeps = null;
            this.datos.registro.tienegarantiafogeps = false;
        }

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

    public consultarAnterior() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        super.consultarAnterior();
    }

    public consultarSiguiente() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        super.consultarSiguiente();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden, t.pk.coperaciongarantia', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgarOperacion', 'ctipogarantia', 'ctipogarantia', 'i.pk = t.pk.coperaciongarantia');
        consulta.addSubquery('TgarOperacion', 'montooriginal', 'montooriginal', 'i.pk = t.pk.coperaciongarantia');
        consulta.addSubquery('TgarOperacion', 'ctipobien', 'ctipobien', 'i.pk = t.pk.coperaciongarantia');
        consulta.addSubquery('TgarTipoGarantia', 'nombre', 'ntipogarantia', 'i.pk = (select o.ctipogarantia from TgarOperacion o where o.pk = t.pk.coperaciongarantia)');
        consulta.addSubquery('TgarTipoBien', 'nombre', 'ntipobien', '(i.pk.ctipogarantia, i.pk.ctipobien) = (select o.ctipogarantia, o.ctipobien from TgarOperacion o where o.pk = t.pk.coperaciongarantia)');
        consulta.addSubquery('TgarOperacionAvaluo', 'valoravaluo', 'valoravaluo', 'i.pk = (select o.pk from TgarOperacion o where o.pk = t.pk.coperaciongarantia)');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (resp.cod == 'OK') {
            this.consultarCatalogosAdicionales();

            if (this.estaVacio(this.registro.mdatos.montooriginal)) {
                this.registro.mdatos.montooriginal = this.registro.mdatos.valoravaluo;
            }

            if (this.lregistros.some(r => r.mdatos.ctipogarantia === TIPO_GARANTIA_FOGEPS)) {
                this.ctipogarantia = TIPO_GARANTIA_FOGEPS;
                this.consultarCoberturasGarantia();
            }
        }
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    validacionConyugue() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'VALIDGARANTIAPER';
        rqConsulta.cperiniciosolicitud = this.mcampos.cpersona;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => this.fijarLovGarantia(resp),
                error => this.appService.dtoServicios.manejoError(this.tabid, error),
                () => this.consultaLovOperacion()
            );
    }

    fijarLovGarantia(resp: any) {
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
        if (resp.cod === 'OK') {
            this.mcampos.isgarantiatercero = false;
            delete this.lovGarantias.mfiltros.ctercerapersona;
            delete this.lovGarantias.mfiltros.cpersona;
            delete this.lovGarantias.mfiltrosesp.ctercerapersona;
            if (resp.iscambiarpersona) {
                this.lovGarantias.mfiltros.cpersona = resp.cpersona;
            } else if (resp.isgarantiatercero !== undefined && resp.isgarantiatercero) {
                this.lovGarantias.mfiltros.ctercerapersona = resp.cpersona;
                this.mcampos.isgarantiatercero = resp.isgarantiatercero;
            } else {
                this.lovGarantias.mfiltros.cpersona = this.mcampos.cpersona;
            }
        }
    }

    consultaLovOperacion() {
        this.lovGarantias.mfiltrosesp.cestatus = 'in (\'VIG\')';
        this.lovGarantias.mfiltrosesp.coperacion = "in(select s.pk from TgarOperacionSaldo s where s.saldo>0)";
        if (!this.mcampos.isgarantiatercero) {
            this.lovGarantias.mfiltrosesp.ctercerapersona = 'is null';
        }

        if (!this.estaVacio(this.solicitud.registro.mdatos.nesvehiculo) && this.solicitud.registro.mdatos.nesvehiculo) {
            this.lovGarantias.mfiltrosesp.pk_ctipobien = "in(select i.pk.ctipobien from TgarTipoBien i where i.esvehiculo = true and i.pk.ctipogarantia = t.ctipogarantia and i.pk.ctipobien = t.ctipobien)";
            this.lovGarantias.mcampos.esvehivulo = this.solicitud.registro.mdatos.nesvehiculo;
            this.mcampos.esvehivulo = this.solicitud.registro.mdatos.nesvehiculo;
        }

        if (this.lovGarantias.mfiltros.cpersona === undefined && !this.mcampos.isgarantiatercero) {
            this.lovGarantias.mfiltros.cpersona = this.mcampos.cpersona;
        }

        if (!this.estaVacio(this.lovGarantias.mfiltros.ctercerapersona) && this.mcampos.isgarantiatercero) {
            this.lovGarantias.mfiltros.ctercerapersona = this.mcampos.cpersona;
        }

        this.lovGarantias.consultar();
        this.lovGarantias.showDialog();
    }

    mostrarLovOperacion(): void {
        if (this.mcampos.cpersona === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.validacionConyugue();
    }


    fijarLovOperacionSelec(reg: any): void {
        if (!this.esGarantiaPermitida(reg.registro)) {
            this.mostrarMensajeError('GARANTÍA NO PERMITIDA PARA EL TIPO DE PRODUCTO DE LA SOLICITUD');
            return;
        }

        if (reg.registro.ctipogarantia === TIPO_GARANTIA_FOGEPS) {
            if (!this.esPlazoGarantiaPermitido(reg.registro)) {
                this.mostrarMensajeError('LA GARANTÍA SELECCIONADA NO APLICA PARA EL PLAZO DE LA OPERACIÓN');
                return;
            }
            this.ctipogarantia = reg.registro.ctipogarantia;

            if (this.datos) {
                this.datos.registro.montofogeps = this.registro.mdatos.montoFogeps;
                this.datos.registro.tienegarantiafogeps = true;
            }
        } else {
            delete this.registro.mdatos.montoFogeps;
            this.lcoberturagarantiacobro = [];
            this.ctipogarantia = '';
            if (this.datos) {
                this.datos.registro.montofogeps = null;
                this.datos.registro.tienegarantiafogeps = false;
            }
        }


        //validacion de vida util
        if (!this.estaVacio(this.solicitud.registro.mdatos.nesvehiculo) && this.solicitud.registro.mdatos.nesvehiculo) {
            let fvencimientoSolicitud = this.solicitud.registro.fvencimiento;
            let anioFabrica = reg.registro.mdatos.naniofabrica;
            let vidaUtil = reg.registro.mdatos.nvidautil;

            const anioFecha = Math.floor(fvencimientoSolicitud / 10000);
            const resultado = anioFecha - anioFabrica;

            if (resultado > vidaUtil) {
                this.mostrarMensajeError("La fecha de vencimiento del préstamo no puede ser mayor a la vida útil del vehículo.");
                return;
            }
        }

        this.registro.pk.coperaciongarantia = reg.registro.pk;
        this.registro.mdatos.ntipogarantia = reg.registro.mdatos.ntipogarantia;
        this.registro.mdatos.ntipobien = reg.registro.mdatos.ntipobien;
        this.registro.mdatos.montooriginal = reg.registro.montooriginal;
        this.registro.orden = this.lregistros.length + 1;
        this.registro.mdatos.ctipogarantia = reg.registro.ctipogarantia

        //informacion del vehiculo
        this.registro.mdatos.ctipogarantianplaca = reg.registro.ctipogarantia;
        this.registro.mdatos.ctipobien = reg.registro.ctipobien;
        this.registro.mdatos.nplaca = reg.registro.mdatos.nplaca;
        this.registro.mdatos.valoravaluo = reg.registro.mdatos.valoravaluo;
        this.registro.mdatos.nmarca = reg.registro.mdatos.nmarca;
        this.registro.mdatos.nmodelo = reg.registro.mdatos.nmodelo;
        this.registro.mdatos.aniofabrica = reg.registro.mdatos.aniofabrica;
        this.registro.mdatos.ndetalleuso = reg.registro.mdatos.ndetalleuso;
        this.registro.mdatos.ntipovehiculo = reg.registro.mdatos.ntipovehiculo;
        this.registro.mdatos.nnumerochasis = reg.registro.mdatos.nnumerochasis;

        if (this.estaVacio(this.registro.mdatos.montooriginal)) {
            this.registro.mdatos.montooriginal = reg.registro.mdatos.valoravaluo;
        }

        if (this.estaVacio(this.registro.mdatos.montooriginal)) {
            this.mostrarMensajeError('MONTO DE GARANTÍA NO DEFINIDO');
            return;
        }

        if (this.registro.mdatos.ctipogarantia === TIPO_GARANTIA_FOGEPS) {
            this.consultarCoberturasGarantia();
        }
    }



    esGarantiaPermitida(registroGar): boolean {
        return this.ltipogarantias.some(
            gar => registroGar.ctipogarantia === gar.pk.ctipogarantia
        );
    }

    esPlazoGarantiaPermitido(registroGar): boolean {
        const garantia = this.ltipogarantias.find(
            gar => registroGar.ctipogarantia === gar.pk.ctipogarantia
        );

        return this.estaVacio(garantia.mdatos.nplazomaximo) || this.solicitud.registro.plazo <= garantia.mdatos.nplazomaximo;
    }




    consultarCatalogosAdicionales(): void {
        this.encerarConsultaCatalogos();

        const mfiltrosTrifario: any = {
            activo: true
        };
        const consultaTarifarioGar = super.crearConsulta('TgarTarifarioTipoGarantia', 'Y', 't.pk', null, null, mfiltrosTrifario);
        consultaTarifarioGar.cantidad = 100;
        this.addConsultaCatalogos('TGARTARIFARIOTIPOGARANTIA', consultaTarifarioGar, null, null, null);

        const mfiltrosFrec: any = {
            pk_cmodulo: this.solicitud.registro.cmodulo,
            pk_cproducto: this.solicitud.registro.cproducto,
            pk_ctipoproducto: this.solicitud.registro.ctipoproducto,
            activo: true
        };
        const consultaTipoGar = super.crearConsulta('TcarProductoGarantias', 'Y', 't.pk.ctipogarantia', null, null, mfiltrosFrec);
        consultaTipoGar.addSubquery('TgarTipoGarantia', 'nombre', 'ntipogarantia', 'i.pk = t.pk.ctipogarantia');
        consultaTipoGar.addSubquery('TgarTipoGarantia', 'plazomaximo', 'nplazomaximo', 'i.pk = t.pk.ctipogarantia');
        consultaTipoGar.cantidad = 100;
        this.addConsultaCatalogos('TIPOGARANTIAS', consultaTipoGar, null, null, 'pk.ctipogarantia', this.componentehijo, true, 'mdatos.ntipogarantia');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (!this.estaVacio(resp.TIPOGARANTIAS)) {
            this.ltipogarantias = resp.TIPOGARANTIAS;
        }

        if (!this.estaVacio(resp.TGARTARIFARIOTIPOGARANTIA)) {
            this.ltarifariogarantia = resp.TGARTARIFARIOTIPOGARANTIA;
        }

    }

    consultarCoberturasGarantia(): void {
        const consulta = super.crearConsulta(
            'TgarCoberturaGarantia',
            'Y',
            't.pk.ccoberturagarantia',
            null,
            null,
            { 'pk.ctipogarantia': TIPO_GARANTIA_FOGEPS }
        );
        consulta.cantidad = 100;
        consulta.setPagina('C');

        const rqConsulta: any = {
            COBERTURASGARANTIA: consulta
        };

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, {
            tabindex: this.tabindex,
            baseurl: environment.ZIMA_CORE_API
        }).subscribe({
            next: resp => this.fijarCoberturasGarantia(resp),
            error: error => this.appService.dtoServicios.manejoError(this.tabid, error),
        },
        );
    }

    fijarCoberturasGarantia(resp: any): void {
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
        if (resp.cod !== 'OK' || this.estaVacio(resp.COBERTURASGARANTIA)) {
            this.lcoberturagarantiacobro = [];
            return;
        }

        this.lcoberturagarantiacobro = resp.COBERTURASGARANTIA.map(cobertura => ({
            label: `${cobertura.porcentaje}%`,
            value: cobertura.porcentaje
        }));

    }

    /**
     * Completa los valores de porcentaje y monto cubiertos de garantias que se compeltaron en el core, se llama desde simulacion, no hace postcommit por lo que en la siguiente mantenimiento si se envia nuevamente
     * @param lsolgar
     */
    completarGarantias(lsolgar) {
        for (const solgar of lsolgar) {
            for (const reg of this.lregistros) {
                if (reg.pk.coperaciongarantia == solgar.pk.coperaciongarantia) {
                    reg.montocobertura = solgar.montocobertura;
                    reg.porcentajecobertura = solgar.porcentajecobertura;
                }
            }
        }
    }


    calcularMontoFogeps(): void {
        const plazo = this.solicitud.registro.plazo;
        const monto = this.solicitud.registro.montooriginal;
        const tarifa = this.ltarifariogarantia.find(t =>
            t.pk.ctipogarantia === this.ctipogarantia && plazo >= t.plazodesde && plazo <= t.plazohasta
        );
        if (!tarifa || this.estaVacio(this.datos.registro.coberturafogeps)) {
            return;
        }
        const montoCubierto = monto * this.datos.registro.coberturafogeps / 100;
        const montoCubiertoTarifa = montoCubierto * tarifa.porcentaje / 100;
        this.registro.mdatos.montoFogeps = montoCubiertoTarifa;
        this.datos.registro.montofogeps = montoCubiertoTarifa;
        this.datos.registro.porcentagetarifariogarantia = tarifa.porcentaje;
    }


}
