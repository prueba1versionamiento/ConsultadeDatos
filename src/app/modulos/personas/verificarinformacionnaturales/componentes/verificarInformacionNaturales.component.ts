import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { AccionesCabeceraComponent } from '../../../../util/shared/componentes/accionesCabecera.component';
import { PersonaNaturalComponent } from '../../creacionnaturales/submodulos/infgeneral/componentes/_personaNatural.component';
import { InformacionGeneralComponent } from '../../creacionnaturales/submodulos/infgeneral/componentes/_informacionGeneral.component';
import { PersonaDireccionComponent } from '../../creacionnaturales/submodulos/direccion/componentes/_personaDireccion.component';
import { PersonaBalanceComponent } from '../../creacionnaturales/submodulos/balance/componentes/_personaBalance.component';
import { PersonaRefPersonalComponent } from '../../creacionnaturales/submodulos/refpersonal/componentes/_personaRefPersonal.component';
import { PersonaRefComercialComponent } from '../../creacionnaturales/submodulos/refcomercial/componentes/_personaRefComercial.component';
import { PersonaDetalleComponent } from '../../creacionnaturales/submodulos/infgeneral/componentes/_personaDetalle.component';

@Component({
    selector: 'app-verificar-informacion-naturales',
    templateUrl: 'verificarInformacionNaturales.html',
    standalone: false
})
export class VerificarInformacionNaturalesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaNaturalComponent, { static: true })
    personaNaturalComponent: PersonaNaturalComponent;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalleComponent: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: false })
    informacionGeneralComponent: InformacionGeneralComponent;

    @ViewChild(PersonaDireccionComponent, { static: true })
    personaDireccionComponent: PersonaDireccionComponent;

    @ViewChild(PersonaBalanceComponent, { static: true })
    personaBalanceComponent: PersonaBalanceComponent;

    @ViewChild(PersonaRefPersonalComponent, { static: true })
    personaRefPersonalComponent: PersonaRefPersonalComponent;

    @ViewChild(PersonaRefComercialComponent, { static: true })
    personaRefComercialComponent: PersonaRefComercialComponent;

    @ViewChild(AccionesCabeceraComponent, { static: true })
    private accionCabezeraComponte: AccionesCabeceraComponent;

    public listasnegras: any = [];

    public totalActualiza: any;

    public mostrarDialogoReporte = false;

    public codigoTratamientoDatos = 'ROLES_TRATAMIENTO_DATOS';

    public mostrarGrabar = true;
    public mostrarDatos = false;

    scrollPanelHeight: string = '45vh';

    linfovalidado: { cpersona: number, cnivel: number, idtramite: number, ctipotarea: number, verificado: boolean }[] = Array(5).fill(null).map(() => ({
        cpersona: null,
        cnivel: null,
        idtramite: null,
        ctipotarea: null,
        verificado: null
    }));

    habilitarEdi: boolean = false;
    soloVisualizar: boolean = false;
    @Input() diccionariotitulos: {};
    @Output() esValidoEmit = new EventEmitter<{ validado: boolean | null, lregistros: any[] }>(null);

    @Output() tabselect = new EventEmitter();

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'CREANATURALES', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
    }

    selectRegistro(registro: any) {
        // No existe para el padre
    }

    crearNuevo() {
        // No existe para el padre
    }


    actualizar() {
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }

        this.crearDtoConsulta();
        super.consultar();
    }

    consultarAnterior() {
    }

    consultarSiguiente() {
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.
        const conPersonaNatural = this.personaNaturalComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaNaturalComponent.alias, conPersonaNatural);

        const conPersonaDetalle = this.personaDetalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDetalleComponent.alias, conPersonaDetalle);
        if (!this.mostrarDatos) {
            const conPersonaDireccion = this.personaDireccionComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaDireccionComponent.alias, conPersonaDireccion);

            const conPersonaBalance = this.personaBalanceComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaBalanceComponent.alias, conPersonaBalance);

            const conPersonaRefPersonal = this.personaRefPersonalComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaRefPersonalComponent.alias, conPersonaRefPersonal);

            const conPersonaRefComercial = this.personaRefComercialComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaRefComercialComponent.alias, conPersonaRefComercial);

        }

    }

    private fijarFiltrosConsulta() {
        this.personaNaturalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDireccionComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaBalanceComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaRefPersonalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaRefComercialComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;

        this.personaNaturalComponent.fijarFiltrosConsulta();
        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.personaDireccionComponent.fijarFiltrosConsulta();
        this.personaBalanceComponent.fijarFiltrosConsulta();
        this.personaRefPersonalComponent.fijarFiltrosConsulta();
        this.personaRefComercialComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaNaturalComponent.validaFiltrosRequeridos() && this.personaDetalleComponent.validaFiltrosRequeridos()
            && this.personaDireccionComponent.validaFiltrosRequeridos() && this.personaBalanceComponent.validaFiltrosRequeridos()
            && this.personaRefPersonalComponent.validaFiltrosRequeridos() && this.personaRefComercialComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        resp.TPERTRAMIENTODATOS = [];
        resp.ROLESPERMITIDOSTRATAMIENTODATOS = "";
        this.personaNaturalComponent.postQuery(resp);
        this.personaDetalleComponent.postQuery(resp);
        this.personaDireccionComponent.postQuery(resp);
        this.personaBalanceComponent.postQuery(resp);
        this.personaRefPersonalComponent.postQuery(resp);
        this.personaRefComercialComponent.postQuery(resp);
        if (resp.cod === 'OK') {
            this.informacionGeneralComponent.mostrareditar = false;
            this.habilitarEdi = true;
        }

        if (this.mod === 3 && (this.tran === 8 || this.tran === 9)) {
            this.esMenorEdad(this.personaNaturalComponent.validadEdad);
        }
        if (this.mod === 3 && this.tran === 70) {
            this.esMayorEdad(this.calcularEdad());
        }
    }


    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

    }

    validarEmail(email) {
        if (email != null) {
            if (email !== "") {
                const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
                if (!re.test(String(email).toLowerCase())) {
                    this.mostrarMensajeError("EL EMAIL NO TIENE FORMATO CORRECTO");
                    return false;
                };
            }
        }
        return (true);
    };

    validarActivosPasivos() {
        return this.personaBalanceComponent.validarBalance();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.personaNaturalComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar() &&
            this.personaDireccionComponent.validaGrabar() && this.personaBalanceComponent.validaGrabar() &&
            this.personaRefPersonalComponent.validaGrabar() && this.personaRefComercialComponent.validaGrabar();
    }

    public postCommit(resp: any) {

    }

    registrarVerificacionListasNegras(): void {
        this.lmantenimiento = [];

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 3;
        this.rqMantenimiento.ctransaccion = 13;
        this.rqMantenimiento.identi = this.mcampos.cpersona;

        // Enviar solo como datos para poder registrar la solicitud de listas negras, se eliminan al registrar la lista negra paraque no grabe
        super.addMantenimientoPorAlias(this.personaNaturalComponent.alias, this.personaNaturalComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));

        super.grabar();
    }

    actualizarPatrimonio(event: any) {
        this.totalActualiza = event;
    }
    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const conTipActividad = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 15 }, { pk_cdetalle: 'not in(\'R\')' }, {});
        conTipActividad.cantidad = 10;
        this.addConsultaCatalogos('TIPACTIV', conTipActividad, this.personaDetalleComponent.ltipoactividad, super.llenaListaCatalogo, 'pk.cdetalle');

        const conTipIdentificaicon = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 7 }, { pk_cdetalle: 'not in(\'R\')' }, {});
        conTipIdentificaicon.cantidad = 10;
        this.addConsultaCatalogos('TIPOIDENT', conTipIdentificaicon, this.personaDetalleComponent.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consSegmento = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 16 }, {}, { clegal: 'MAN' });
        consSegmento.cantidad = 50;
        this.addConsultaCatalogos('SEGMENTO', consSegmento, this.personaDetalleComponent.lsegmento, super.llenaListaCatalogo, 'pk.cdetalle');

        const consFunEst = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 17 }, {});
        consFunEst.cantidad = 50;
        this.addConsultaCatalogos('FUNEST', consFunEst, this.personaDetalleComponent.lfuncionestatal, super.llenaListaCatalogo, 'pk.cdetalle');

        const consZona = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 18 }, {});
        consZona.cantidad = 50;
        this.addConsultaCatalogos('ZOMA', consZona, this.personaDetalleComponent.lzona, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 216 }, {});
        consultaProf.cantidad = 1000;
        this.addConsultaCatalogos('PROFESION', consultaProf, this.personaNaturalComponent.lprofesion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaEtnia = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 60 }, {});
        consultaEtnia.cantidad = 50;
        this.addConsultaCatalogos('ETNIA', consultaEtnia, this.personaNaturalComponent.letnia, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaVincFam = super.crearConsulta('TperTipoVinculacion', 'Y', 't.nombre', {}, {});
        consultaVincFam.cantidad = 30;
        this.addConsultaCatalogos('VINFAMILIAR', consultaVincFam, this.personaRefPersonalComponent.ltipovinculacion, super.llenaListaCatalogo, 'pk');

        const consultaTipoReligion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 70 }, {});
        consultaProf.cantidad = 1000;
        this.addConsultaCatalogos('RELIGION', consultaTipoReligion, this.personaNaturalComponent.lreligion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaComparteReligion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 71 }, {});
        consultaProf.cantidad = 1000;
        this.addConsultaCatalogos('COMPARTERELIGION', consultaComparteReligion, this.personaNaturalComponent.lcompartereligion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaEdad = super.crearConsulta('TgenParametros', 'N', null, { pk_codigo: 'MAYOR_EDAD' }, {});
        consultaEdad.cantidad = 1;
        this.addConsultaCatalogos('EDAD', consultaEdad, null, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        this.personaNaturalComponent.jsonEdad = resp.EDAD;
        this.consultar();
        this.tabselect.emit({ indextab: 1 });
    }

    //metodo para validar si el socio es menor de edad
    esMenorEdad(edad) {
        if (edad < this.personaNaturalComponent.jsonEdad.numero) {
            this.informacionGeneralComponent.mostrareditar = false;
            this.accionCabezeraComponte.deshabilitarBotonGrabar = true;
            this.mostrarDatos = true;
            this.mostrarMensajeError('El socio/Cliente es menor de edad, solicite la información al área de Operaciones')
        } else {
            this.accionCabezeraComponte.deshabilitarBotonGrabar = false;
            this.informacionGeneralComponent.mostrareditar = true;
            this.mostrarDatos = false;
        }
    }
    esMayorEdad(edad) {
        if (edad >= this.personaNaturalComponent.jsonEdad.numero) {
            this.informacionGeneralComponent.mostrareditar = false;
            this.accionCabezeraComponte.deshabilitarBotonGrabar = true;
            this.mostrarDatos = true;
            this.mostrarMensajeError('El socio/Cliente es mayor de edad, esta transacción es solo para menores de edad')
        } else {
            this.accionCabezeraComponte.deshabilitarBotonGrabar = false;
            this.informacionGeneralComponent.mostrareditar = true;
            this.mostrarDatos = false;
        }
    }
    calcularEdad() {
        let edad: any;
        if (this.mcampos.fnacimiento) {
            let fnacimiento = this.mcampos.fnacimiento;
            if (typeof fnacimiento === 'string') {
                fnacimiento = new Date(fnacimiento)
            }
            if (fnacimiento > new Date()) {
                this.mostrarMensajeError("LA FECHA DE NACIMIENTO NO PUEDE SER MAYOR QUE LA FECHA ACTUAL");
                edad = '';
            } else {
                const timeDiff = Math.abs(Date.now() - fnacimiento);
                edad = (timeDiff / (1000 * 3600 * 24)) / 365;
                edad = Number(edad.toFixed(2));

            }
            return edad;
        }
    }

    limpiarComillasMantenimiento() {
        //persona natural (observacion)
        if (this.personaNaturalComponent.registro.observaciones !== null && this.personaNaturalComponent.registro.observaciones !== undefined)
            this.personaNaturalComponent.registro.observaciones = this.personaNaturalComponent.registro.observaciones.replace(/"/g, '\\"');
        if (this.personaDireccionComponent.registro.direccion !== null && this.personaDireccionComponent.registro.direccion !== undefined)
            this.personaDireccionComponent.registro.direccion = this.personaDireccionComponent.registro.direccion.replace(/"/g, '\\"');
        if (this.personaDireccionComponent.registro.referencia !== null && this.personaDireccionComponent.registro.referencia !== undefined)
            this.personaDireccionComponent.registro.referencia = this.personaDireccionComponent.registro.referencia.replace(/"/g, '\\"');
        if (this.personaBalanceComponent.registro.descripcion !== null && this.personaBalanceComponent.registro.descripcion !== undefined)
            this.personaBalanceComponent.registro.descripcion = this.personaBalanceComponent.registro.descripcion.replace(/"/g, '\\"');
        if (this.personaRefPersonalComponent.registro.direccion !== null && this.personaRefPersonalComponent.registro.direccion !== undefined)
            this.personaRefPersonalComponent.registro.direccion = this.personaRefPersonalComponent.registro.direccion.replace(/"/g, '\\"');
        if (this.personaRefPersonalComponent.registro.descripcion !== null && this.personaRefPersonalComponent.registro.descripcion !== undefined)
            this.personaRefPersonalComponent.registro.descripcion = this.personaRefPersonalComponent.registro.descripcion.replace(/"/g, '\\"');
        if (this.personaRefComercialComponent.registro.direccion !== null && this.personaRefComercialComponent.registro.direccion !== undefined)
            this.personaRefComercialComponent.registro.direccion = this.personaRefComercialComponent.registro.direccion.replace(/"/g, '\\"');
        if (this.personaRefComercialComponent.registro.descripcion !== null && this.personaRefComercialComponent.registro.descripcion !== undefined)
            this.personaRefComercialComponent.registro.descripcion = this.personaRefComercialComponent.registro.descripcion.replace(/"/g, '\\"');

    }

    emitirValidacionInformacion(posicion: number) {
        this.linfovalidado[posicion].cnivel = posicion + 1;
        this.linfovalidado[posicion].cpersona = this.mcampos.cpersona;
        this.linfovalidado[posicion].idtramite = this.mcampos.idtramite;
        this.linfovalidado[posicion].ctipotarea = this.mcampos.ctipotarea;
        const validado = this.evaluarInformacionValidada();
        this.esValidoEmit.emit({ validado: validado, lregistros: this.linfovalidado });
    }


    evaluarInformacionValidada(): boolean | null {
        const tieneNull = this.linfovalidado.some(registro => registro.verificado === null);
        if (tieneNull) {
            return null;
        }
        //se valida primero cuantos check estan seleccionados y se emite el resultado
        // Verificar si todos los elementos de la lista son true
        const todosTrue = this.linfovalidado.every(elemento => elemento.verificado === true);

        // Si todos los elementos son true, retornar true; de lo contrario, retornar false
        return todosTrue;
    }

    onTabChange(event: any) {
        this.tabselect.emit({ indextab: event.index + 1 });
    }

}
