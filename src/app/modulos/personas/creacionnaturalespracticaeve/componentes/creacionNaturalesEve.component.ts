import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../lov/personas/componentes/lov.personas.component';
import { PersonaDetalleComponent } from '../submodulos/infgeneral/componentes/_personaDetalle.component';
import { InformacionGeneralComponent } from '../submodulos/infgeneral/componentes/_informacionGeneral.component';
import { PersonaDireccionComponent } from '../submodulos/direccion/componentes/_personaDireccion.component';
import { PersonaTrabajoComponent } from '../submodulos/trabajo/componentes/_personaTrabajo.component';
import { PersonaInfAdicionalComponent } from '../submodulos/infadicional/componentes/_personaInfAdicional.component';
import { PersonaRefBancariaComponent } from '../submodulos/refbancaria/componentes/_personaRefBancaria.component';
import { PersonaRefPersonalComponent } from '../submodulos/refpersonal/componentes/_personaRefPersonal.component';
import { PersonaRefComercialComponent } from '../submodulos/refcomercial/componentes/_personaRefComercial.component';
import { PersonaComentarioComponent } from '../submodulos/comentario/componentes/_personaComentario.component';
//import { LovRegCivilComponent } from '../../lov/regcivil/componentes/lov.regcivil.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { ConfirmationService } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AccionesCabeceraComponent } from '../../../../util/shared/componentes/accionesCabecera.component';
import { PersonaBalanceComponent } from '../submodulos/balance/componentes/_personaBalance.component';
import { ValidacionListasNegrasComponent } from '@cima/util/shared/componentes/validacionListasNegras.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DOCUMENT } from '@angular/common';
import { inject } from '@angular/core';     ///////////////EVE
import { DropdownModule } from 'primeng/dropdown';  ////////////////EVE
import { FormsModule } from '@angular/forms';//////EVE
import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';

@Component({
    selector: 'app-creacion-naturales-eve',
    templateUrl: 'creacionNaturalesEve.html',
    standalone: true,
    providers: [ConfirmationService, { provide: DOCUMENT, useValue: document }],

    imports: [SharedModule, ConfirmDialogModule, DropdownModule, FormsModule, PersonaNaturalComponent
    ],
    //DocsTransaccionModule, JasperModule,
})
export class CreacionNaturalesEveComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(InformacionGeneralComponent, { static: false })
    informacionGeneralComponent: InformacionGeneralComponent;

    @ViewChild(PersonaDireccionComponent, { static: true })
    personaDireccionComponent: PersonaDireccionComponent;

    @ViewChild(PersonaTrabajoComponent, { static: true })
    personaTrabajoComponent: PersonaTrabajoComponent;

    @ViewChild(PersonaInfAdicionalComponent, { static: true })
    personaInfAdicionalComponent: PersonaInfAdicionalComponent;

    @ViewChild(PersonaBalanceComponent, { static: true })
    personaBalanceComponent: PersonaBalanceComponent;

    @ViewChild(PersonaRefBancariaComponent, { static: true })
    personaRefBancariaComponent: PersonaRefBancariaComponent;

    @ViewChild(PersonaRefPersonalComponent, { static: true })
    personaRefPersonalComponent: PersonaRefPersonalComponent;

    @ViewChild(PersonaRefComercialComponent, { static: true })
    personaRefComercialComponent: PersonaRefComercialComponent;

    @ViewChild(PersonaComentarioComponent, { static: true })
    personaComentarioComponent: PersonaComentarioComponent;

    @ViewChild(DocsTransaccionComponent, { static: false })
    docsportransaccion: DocsTransaccionComponent;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    //@ViewChild(LovRegCivilComponent, { static: true })
    //private lovRegCivil: LovRegCivilComponent;

    @ViewChild('repregciv', { static: false })
    public repregciv: JasperComponent;

    @ViewChild(AccionesCabeceraComponent, { static: true })
    private accionCabezeraComponte: AccionesCabeceraComponent;

    @ViewChild(ValidacionListasNegrasComponent, { static: true })
    private validalistasnegras: ValidacionListasNegrasComponent;

    @ViewChild(PersonaNaturalComponent, { static: true })
    personaNaturalComponent: PersonaNaturalComponent;

    public listasnegras: any = [];

    public totalActualiza: any;

    public mostrarDialogoReporte = false;

    public codigoTratamientoDatos = 'ROLES_TRATAMIENTO_DATOS';

    public mostrarGrabar = true;
    public mostrarDatos = false;
    public escontratoactivofunc: boolean = false;
    public tieneOperaciones: boolean;
    public lrolmancriticos: any[] = [];
    public lprofesion: any = [];

    //private mensajeAlServidor = inject(MensajeService);  /////////////////EVE

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService, public alertService: AlertService) {
        super(router, appService, 'TperDatosPersonalesEve', 'TPERDATOSPERSONALESEVE', false, false);
        this.componentehijo = this;
    }

    // Opciones para Género
    generos = [
        { label: 'Masculino', value: 'M' },
        { label: 'Femenino', value: 'F' },
    ];

    // Opciones para Estado Civil
    estadosCiviles = [
        { label: 'Soltero/a', value: 'SOLTERO' },
        { label: 'Casado/a', value: 'CASADO' },
        { label: 'Divorciado/a', value: 'DIVORCIADO' },
        { label: 'Unión Libre', value: 'UNION_LIBRE' }
    ];


    conjuntoMostrar: string = '';
    transaccionExitosaConjunto: boolean = false;


    ngOnInit() {

        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
        this.consultarCatalogos();
        this.crearNuevo();
    }

    ngAfterViewInit() {

    }

    selectRegistro(registro: any) {
        // No existe para el padre
    }

    crearNuevo() {
        super.crearNuevo();

    }


    actualizar() {
        // No existe para el padre
        super.actualizar();
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }


    public crearDtoConsulta() {

    }

    private fijarFiltrosConsulta() {
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {

    }
    // INICIA MANTENIMIENTO
    grabar(): void {
        // Guardamos temporalmente el código seleccionado antes de que el framework reinicie el registro
        const profesionSeleccionada = this.registro.profesion;

        this.actualizar();
        this.lmantenimiento = [];
        this.crearDtoMantenimiento();
        super.grabar();

        // Restauramos el valor en pantalla por si super.grabar() lo limpia localmente
        this.registro.profesion = profesionSeleccionada;
    }

    public postCommit(resp: any) {
        const profesionGuardada = this.registro.profesion;
        super.postCommitEntityBean(resp);

        // Si la transacción fue OK, mantenemos visible la profesión seleccionada en el campo
        if (resp.cod === 'OK' && profesionGuardada != null) {
            this.registro.profesion = String(profesionGuardada);
        }
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaProf = super.crearConsulta(
            'TgenCatalogoDetalle',
            'Y',
            't.nombre',
            { 'pk.ccatalogo': 216 },
            {}
        );

        consultaProf.cantidad = 1000;

        this.addConsultaCatalogos(
            'PROFESION',
            consultaProf,
            this.lprofesion,
            (lista: any, dato: any) => {
                lista.length = 0; // Limpiamos manteniendo la referencia original
                for (const item of dato) {
                    lista.push({
                        label: item.nombre,
                        value: String(item.pk?.cdetalle ?? item.cdetalle)
                    });
                }
            },
            'pk.cdetalle'
        );

        this.ejecutarConsultaCatalogos();
    }



    validarActivosPasivos() {
        return this.personaBalanceComponent.validarBalance();
    }

    validaGrabar(): boolean {

        return super.validaGrabar();
    }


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

    inicializarRutas() {

    }

    validarNacionalidad(): boolean {

        return false;
    }

    validarIndiciosFactaCRS(event: any) {
        this.informacionGeneralComponent.validarIndicioCdetalle();
    }

    verificarRolManCritico() {
        return this.lrolmancriticos.includes(this.appService.crol.toString());
    }
}
