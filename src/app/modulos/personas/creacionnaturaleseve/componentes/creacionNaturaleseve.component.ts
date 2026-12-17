import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../lov/personas/componentes/lov.personas.component';
import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';
import { LovRegCivilComponent } from '../../lov/regcivil/componentes/lov.regcivil.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { ConfirmationService } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AccionesCabeceraComponent } from '../../../../util/shared/componentes/accionesCabecera.component';
//import { PersonaBalanceComponent } from '../submodulos/balance/componentes/_personaBalance.component';
import { ValidacionListasNegrasComponent } from '@cima/util/shared/componentes/validacionListasNegras.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';  ////////////////EVE
import { LovPersonaEveComponent } from "../submodulos/infadicional/componentes/lovedatoseve.componente";
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';


@Component({
    selector: 'app-creacion-naturales-eve2',
    templateUrl: 'creacionNaturaleseve.html',
    standalone: true,
    providers: [ConfirmationService],
    imports: [SharedModule, LovPersonaEveComponent, LovRegCivilComponent, DocsTransaccionModule, AccionesEditarComponent, JasperModule, ConfirmDialogModule, DropdownModule, PersonaNaturalComponent
    ],
})
export class CreacionNaturalesEve2Component extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonaEveComponent, { static: true })
    lovPersonaEve: LovPersonaEveComponent;

    @ViewChild('frmActividad', { static: true })
    formularioActividad: NgForm;

    @ViewChild('repregciv', { static: false })
    public repregciv: JasperComponent;

    @ViewChild(AccionesCabeceraComponent, { static: true })
    private accionCabezeraComponte: AccionesCabeceraComponent;

    @ViewChild(ValidacionListasNegrasComponent, { static: true })
    private validalistasnegras: ValidacionListasNegrasComponent;

    @ViewChild(PersonaNaturalComponent, { static: true })
    personaNaturalComponent: PersonaNaturalComponent;

    @ViewChild(AccionesEditarComponent, { static: true })
    public accionesEditar: AccionesEditarComponent;

    public listasnegras: any = [];

    public totalActualiza: any;

    public mostrarDialogoReporte = false;

    public codigoTratamientoDatos = 'ROLES_TRATAMIENTO_DATOS';

    public mostrarGrabar = true;
    public mostrarDatos = false;
    public escontratoactivofunc: boolean = false;
    public tieneOperaciones: boolean;
    public lrolmancriticos: any[] = [];

    public esModificacion = false;


    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService, public alertService: AlertService) {
        //super(router, appService, 'TperInformacionP1', 'TPERINFORMACIONP1', true);
        super(router, appService, 'TperDatosPersonalesEve', 'TPERDATOSPERSONALESEVE', true);
    }

    generos = [
        { label: 'Masculino', value: 'M' },
        { label: 'Femenino', value: 'F' },
    ];

    estadosCiviles = [
        { label: 'Soltero/a', value: 'SOLTERO' },
        { label: 'Casado/a', value: 'CASADO' },
        { label: 'Divorciado/a', value: 'DIVORCIADO' },
        { label: 'Unión Libre', value: 'UNION_LIBRE' }
    ];


    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);

        console.log('MCAMPOS INICIAL:', this.mcampos);
        console.log('CAMPOS FECHA:', this.mcampos?.camposfecha);

    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    selectRegistro(registro: any) {
        // No existe para el padre
    }

    crearNuevo() {
        this.esModificacion = false;

        console.log('ENTRÓ A crearNuevo');

        this.registro = {
            mdatos: {
                pk: ''
            },
            actualizar: false,
            idreg: 0,
            esnuevo: true,
            pk: ''
        };

        console.log('REGISTRO INICIALIZADO:', this.registro);
    }

    public mostrareditar = true;

    actualizar() {

        super.actualizar();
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

    mostrarDialogoReportes() {
        this.mostrarDialogoReporte = true;
    }

    private formatearFechaCore(fecha: any): string {
        if (!fecha) return null;

        if (fecha instanceof Date) {
            const yyyy = fecha.getFullYear();
            const mm = String(fecha.getMonth() + 1).padStart(2, '0');
            const dd = String(fecha.getDate()).padStart(2, '0');
            return `${yyyy}-${mm}-${dd} 00:00:00`;
        }

        if (typeof fecha === 'string') {
            const soloFecha = fecha.split(' ')[0].split('T')[0];
            return `${soloFecha} 00:00:00`;
        }

        return fecha;
    }

    public fijarLovPersonasSelec(evento: any): void {
        this.esModificacion = true;

        const persona = evento.registro;
        if (persona == null) return;

        const fechaFormateada = this.formatearFechaCore(persona.fechanacimiento);

        // Datos del formulario
        this.mcampos.pk = persona.pk;
        this.mcampos.primernombre = persona.primernombre;
        this.mcampos.segundonombre = persona.segundonombre;
        this.mcampos.apellidopaterno = persona.apellidopaterno;
        this.mcampos.apellidomaterno = persona.apellidomaterno;
        this.mcampos.fechanacimiento = fechaFormateada;
        this.mcampos.edad = persona.edad;
        this.mcampos.profesion = persona.profesion;
        this.mcampos.genero = persona.genero;
        this.mcampos.telefono = persona.telefono;
        this.mcampos.correo = persona.correo;
        this.mcampos.estadocivil = persona.estadocivil;
        this.personaNaturalComponent.registro.genero = persona.genero2;
        //this.personaNaturalComponent.registro.estadocivil = persona.estadocivil2;
        this.personaNaturalComponent.registro.profesion = persona.profesion2;

        // Registro que utilizará el mantenimiento
        this.registro = {
            mdatos: { pk: persona.pk },
            pk: persona.pk,
            primernombre: persona.primernombre,
            segundonombre: persona.segundonombre,
            apellidopaterno: persona.apellidopaterno,
            apellidomaterno: persona.apellidomaterno,
            fechanacimiento: fechaFormateada,
            edad: persona.edad,
            profesion: persona.profesion,
            genero: persona.genero,
            telefono: persona.telefono,
            correo: persona.correo,
            estadocivil: persona.estadocivil,
            esnuevo: false,
            actualizar: false,
            idreg: persona.idreg || Date.now()
        };

        this.lregistros = [JSON.parse(JSON.stringify(this.registro))];
        this.lregistrosOriginales = [JSON.parse(JSON.stringify(this.registro))];
        this.lregistroseliminar = [];
    }



    consultarAnterior() {
    }

    consultarSiguiente() {
    }

    public crearDtoConsulta() {

        this.crearConsultaTratamientoDatos();

    }

    private fijarFiltrosConsulta() {

    }

    validaFiltrosConsulta(): boolean {
        return super.validaGrabar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {

    }


    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************

    grabar(): void {
        this.lmantenimiento = [];
        this.crearDtoMantenimiento();

        if (this.esModificacion) {
            // Envía la petición a la transacción 5050 (Módulo 3) donde está InformacionEve
            this.rqMantenimiento.mdatos.cmodulo = 3;
            this.rqMantenimiento.mdatos.ctransaccion = 5050;
        } else {
            // Mantiene la transacción 7070 para ingreso nuevo
            this.rqMantenimiento.mdatos.cmodulo = 3;
            this.rqMantenimiento.mdatos.ctransaccion = 7070;
        }

        super.grabar();
    }
    /*grabar(): void {
        this.actualizar();
        this.lmantenimiento = [];
        this.crearDtoMantenimiento();
        super.grabar();

    }*/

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

    }

    public crearDtoMantenimiento() {
        const fechaFormateada = this.formatearFechaCore(this.mcampos.fechanacimiento);

        const registroLimpio: any = {
            mdatos: {
                pk: this.mcampos.pk
            },
            actualizar: true,
            idreg: 0,
            esnuevo: true,
            pk: this.mcampos.pk,
            primernombre: this.mcampos.primernombre,
            segundonombre: this.mcampos.segundonombre,
            apellidopaterno: this.mcampos.apellidopaterno,
            apellidomaterno: this.mcampos.apellidomaterno,
            fechanacimiento: fechaFormateada, // Siempre 'YYYY-MM-DD 00:00:00'
            edad: this.mcampos.edad,
            profesion: this.mcampos.profesion,
            genero: this.mcampos.genero,
            telefono: this.mcampos.telefono,
            correo: this.mcampos.correo,
            estadocivil: this.mcampos.estadocivil
        };

        this.registro = registroLimpio;
        this.lregistros = [registroLimpio];
        this.lregistrosOriginales = [];

        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);

        //console.log('PAYLOAD FINAL A ENVIAR:', JSON.stringify(this.lmantenimiento, null, 2));
    }



    //public crearDtoMantenimiento() {
    //    const mantenimiento = super.getMantenimiento(1);
    //    super.addMantenimientoPorAlias(this.alias, mantenimiento);
    //}

    validaGrabar() {
        return super.validaGrabar();
    }

    public postCommit(resp: any) {
        console.log('RESPUESTA DEL GUARDADO:', resp);

        //console.log('REGISTRO PADRE:', this.registro);

    }

    construirComentarios(lcomentarios) {
        if (this.estaVacio(lcomentarios)) {
            return '';
        }
        return lcomentarios.join('\n');
    }

    registrarVerificacionListasNegras(event: any): void {

    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonaEve.showDialog();
    }

    /**Retorno de lov de personas. */
    //fijarLovPersonasSelec(reg: any): void {

    //}

    mostrarLovRegCivil(): void {
    }

    fijarLovRegCivil(reg: any): void {

    }

    llenaInformacionRegistro(datosRegistroCivil) {

    }

    descargarReporteRegistroCivil(): void {
    }

    actualizarPatrimonio(event: any) {
        this.totalActualiza = event;
    }
    //consultarCatalogos(): any {

    //}


    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaProf = super.crearConsulta(
            'TgenCatalogoDetalle',
            'Y',
            't.nombre',
            { pk_ccatalogo: 216 },
            {}
        );

        consultaProf.cantidad = 1000;

        this.addConsultaCatalogos(
            'PROFESION',
            consultaProf,
            this.personaNaturalComponent.lprofesion,
            super.llenaListaCatalogo,
            'pk.cdetalle'
        );

        this.ejecutarConsultaCatalogos();
    }


    postQueryCatalogos(resp) {
    }

    crearConsultaTratamientoDatos() {
    }
    //metodo para validar si el socio es menor de edad


    /*calcularEdad() {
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
                edad = Number(edad.toFixed(0));

            }
            return edad;
        }
    }*/

    calcularEdad() {
        let edad: any;
        if (this.registro.fechanacimiento) {
            let fnacimiento = this.registro.fechanacimiento;
            if (typeof fnacimiento === 'string') {
                fnacimiento = new Date(fnacimiento)
            }
            if (fnacimiento > new Date()) {
                this.mostrarMensajeError("LA FECHA DE NACIMIENTO NO PUEDE SER MAYOR QUE LA FECHA ACTUAL");
                edad = '';
            } else {
                const timeDiff = Math.abs(Date.now() - fnacimiento);
                edad = (timeDiff / (1000 * 3600 * 24)) / 365;
                edad = Number(edad.toFixed(0));

            }
            //return edad;
            this.registro.edad = edad;
        } else {
            this.registro.edad = '';

        }
    }

    limpiarComillasMantenimiento() {

    }

    //Agregamos las rutas para los documentos, como recien se crea la persona, en esta transaccion se encvian los datos de la persona
    //menos el cpersona, a menos que ya este en un mantenimientos
    inicializarRutas() {

    }

    esMayorEdadTrabajo(edad: any): boolean {
        return edad >= this.personaNaturalComponent.jsonEdad.numero;
    }

    validarNacionalidad(): boolean {
        if (!this.estaVacio(this.personaNaturalComponent.registro.cnacionalidad) && this.personaNaturalComponent.registro.cnacionalidad === 'USA') {
            return true;
        }
        if (!this.estaVacio(this.personaNaturalComponent.registro.cnacionalidadadicional) && this.personaNaturalComponent.registro.cnacionalidadadicional === 'USA') {
            return true;
        }
        if (!this.estaVacio(this.personaNaturalComponent.registro.cpaisnacimiento) && this.personaNaturalComponent.registro.cpaisnacimiento === 'US') {
            return true;
        }
        return false;
    }

    validarIndiciosFactaCRS(event: any) {
    }

    verificarRolManCritico() {
        return this.lrolmancriticos.includes(this.appService.crol.toString());
    }
}
