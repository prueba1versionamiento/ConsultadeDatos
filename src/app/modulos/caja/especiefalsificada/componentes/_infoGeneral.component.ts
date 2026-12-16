import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { LovNacionalidadesComponent } from '@cima/modulos/generales/lov/nacionalidades/componentes/lov.nacionalidades.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-info-general',
    templateUrl: '_infoGeneral.html',
    standalone: true,
    imports: [SharedModule, LovNacionalidadesComponent]
})
export class InfoGeneralComponent extends BaseComponent implements OnInit {

    @ViewChild(LovNacionalidadesComponent, { static: false })
    private lovNacionalidades: LovNacionalidadesComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    mcamposaux: any = {};
    public mostrarDialogoBilletes = false;
    public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];
    public lbilletes: SelectItem[] = [{ label: '...', value: null }];
    public lmonedas: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CREAESPECIEFALSIFICADA', true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.llenarTipoIdentificacion();
        this.consultarPersonaInstitucion();
        this.llenarBilletes();
        this.llenarMonedas();
        this.mcampos.frecepcion = this.formatoFecha(new Date());
    }

    crearNuevo() {
        this.mostrarDialogoBilletes = true;
    }

    cargarBilleteDetalle() {
        this.mostrarDialogoBilletes = false;
        this.lregistros.push({
            frecepcion: this.mcampos.frecepcion,
            serienumero: this.mcampos.serienumero,
            denominacion: this.lbilletes.find((e) => e.value == this.mcampos.cdenominacion),
        })
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        this.mfiltros.pk_cpersona = this.mcampos.cpersona
    }

    public consultarPersonaTenedor() {
        this.rqConsulta.cpersona = this.mcampos.cpersona;
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTADATOSINSTITUCION';
        super.consultar();
    }

    public consultarPersonaInstitucion() {
        this.rqConsulta.csucursal = this.appService.dtoServicios.mradicacion['csucursal'];
        this.rqConsulta.cagencia = this.appService.dtoServicios.mradicacion['cagencia'];
        this.rqConsulta.cpersonafuncionario = this.appService.dtoServicios.mradicacion['cp'];
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTADATOSINSTITUCION';
        super.consultar();
    }

    public filtrarDatosInstitucion(resul: any) {
        const { INFINSTITUCION } = resul
        if (!this.estaVacio(INFINSTITUCION)) {
            this.mcampos.telefonoagencia = INFINSTITUCION.telefonoagencia;
            this.mcampos.ciudadagencia = INFINSTITUCION.nomciudadagencia;
            this.mcampos.cargoagencia = INFINSTITUCION.nomcargo;
            this.mcampos.provincia = INFINSTITUCION.nomprovagencia;
            this.mcampos.nombreagencia = INFINSTITUCION.nomagencia;
            this.mcampos.ext = INFINSTITUCION.extagencia;
            this.mcampos.ncompaniaagencia = this.appService.dtoServicios.mradicacion['ncompania'];
            this.mcampos.csucursalagencia = this.appService.dtoServicios.mradicacion['cs'];
            this.mcampos.nombrefuncionario = this.appService.dtoServicios.mradicacion['np'];
        }
    }

    public filtrarDatosTenedor(resp: any) {
        const { DATOSTENEDOR } = resp
        if (!this.estaVacio(resp.DATOSTENEDOR)) {
            this.mcampos.identificacion = DATOSTENEDOR.identificacion;
            this.mcampos.tipoIdentificacion = DATOSTENEDOR.tipoidentificacdetalle;
            this.mcampos.nnacionalidad = DATOSTENEDOR.nnacionalidad;
            this.mcampos.cnacionalidad = DATOSTENEDOR.cnacionalidad;
            this.mcampos.celular = DATOSTENEDOR.celular;
            this.mcampos.dirpermanente = DATOSTENEDOR.dirpermanente;
            this.mcampos.email = DATOSTENEDOR.email;
            this.mcampos.apellidopaterno = DATOSTENEDOR.apellidopaterno;
            this.mcampos.apellidomaterno = DATOSTENEDOR.apellidomaterno;
            this.mcampos.primernombre = DATOSTENEDOR.primernombre;
            this.mcampos.segundonombre = DATOSTENEDOR.segundonombre;
            this.mcampos.lrecepcion = this.mcampos.ciudadagencia;
            this.filtrarDatosTenedorAux(DATOSTENEDOR);
        }

    }

    public filtrarDatosTenedorAux(DATOSTENEDOR: any) {
        this.mcamposaux.identificacion = DATOSTENEDOR.identificacion;
        this.mcamposaux.tipoIdentificacion = DATOSTENEDOR.tipoidentificacdetalle;
        this.mcamposaux.nnacionalidad = DATOSTENEDOR.nnacionalidad;
        this.mcamposaux.cnacionalidad = DATOSTENEDOR.cnacionalidad;
        this.mcamposaux.telefono = DATOSTENEDOR.celular;
        this.mcamposaux.dirpermanente = DATOSTENEDOR.dirpermanente;
        this.mcamposaux.email = DATOSTENEDOR.email;
        this.mcamposaux.apellidopaterno = DATOSTENEDOR.apellidopaterno;
        this.mcamposaux.apellidomaterno = DATOSTENEDOR.apellidomaterno;
        this.mcamposaux.primernombre = DATOSTENEDOR.primernombre;
        this.mcamposaux.segundonombre = DATOSTENEDOR.segundonombre;
        this.mcamposaux.lrecepcion = this.mcampos.ciudadagencia;
    }

    private formatoFecha(date: Date): string {
        let month = this.digitos(date.getMonth());
        let day = this.digitos(date.getDay());
        let year = this.digitos(date.getFullYear());
        let hour = this.digitos(date.getHours());
        let minut = this.digitos(date.getMinutes());
        return `${year}-${month}-${day} ${hour}:${minut}`;
    }

    private digitos(num: number): string {
        return `${num < 10 ? '0' + num : num}`
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod != "OK") {
            return;
        }
        this.filtrarDatosTenedor(resp);
        this.filtrarDatosInstitucion(resp);
    }
    // Fin CONSULTA *********************

    eliminar() {
        super.eliminar();
    }

    validaGrabar() {
        return true;
    }

    grabar(): void {
        this.rqMantenimiento.mdatos.datosinstitucion = this.mcampos;
        this.rqMantenimiento.mdatos.datostenerdor = this.mcampos;
        this.rqMantenimiento.mdatos.listabilletes = this.lregistros;
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {

    }

    /**Muestra lov de nacionalidades */
    mostrarLovNacionalidades(): void {
        this.lovNacionalidades.mfiltros.pk = 'ECU';
        this.lovNacionalidades.consultar();
        this.lovNacionalidades.showDialog();
    }

    /**Retorno de lov de nacionalidades. */
    fijarLovNacionalidadesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cnacionalidad = reg.registro.pk;
            this.mcampos.nnacionalidad = reg.registro.nombre;
        }
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.consultar();
            this.consultarPersonaTenedor();
        }
    }

    llenarTipoIdentificacion() {
        this.ltipoidentificacion = [];
        this.ltipoidentificacion.push(
            { label: '...', value: null },
            { label: 'CÉDULA', value: 'C' },
            { label: 'PASAPORTE', value: 'E' },
            { label: 'REFUGIADO', value: 'F' },
            { label: 'RUC', value: 'R' });
    }

    llenarBilletes() {
        this.lbilletes = [];
        this.lregistros = [];
        this.lbilletes.push(
            { label: '...', value: null },
            { label: '1', value: '7' },
            { label: '2', value: '8' },
            { label: '5', value: '9' },
            { label: '10', value: '10' },
            { label: '20', value: '11' },
            { label: '50', value: '12' },
            { label: '100', value: '13' });
    }

    llenarMonedas() {
        this.lmonedas = [];
        this.lregistros = [];
        this.lmonedas.push(
            { label: '...', value: null },
            { label: '0.01', value: '1' },
            { label: '0.05', value: '2' },
            { label: '0.1', value: '3' },
            { label: '0.25', value: '4' },
            { label: '0.5', value: '5' },
            { label: '1', value: '6' });
    }

    public generarcodigo() {
        const cprovincia = (this.estaVacio(this.registro.cpprovincia)) ? '' : this.registro.cpprovincia;
        const ccanton = (this.estaVacio(this.registro.ccanton)) ? '' : this.registro.ccanton;
        const cparroquia = (this.estaVacio(this.registro.cparroquia)) ? '' : this.registro.cparroquia;
        this.registro.codigopostal = cprovincia + ccanton + cparroquia;
    }

    datosInputDisable(mcampo: any): boolean {
        if (!this.editable) {
            return true;
        }
        if (this.editable && this.mcamposaux == null) {
            return false;
        }
        if (this.mcamposaux[mcampo] == null && this.editable) {
            return false;
        }
        return true;
    }

    nacionalidadInputShow(): boolean {
        if (!this.editable) {
            return false;
        }
        if (this.editable && this.mcamposaux == null) {
            return true;
        }
        if (this.mcamposaux.nnacionalidad == null && this.editable) {
            return true;
        }
        return false;
    }
}
