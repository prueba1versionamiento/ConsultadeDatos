import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { TipoVinculacionFamiliarComponent } from '../../tipovinculacionfamiliar/componentes/tipoVinculacionFamiliar.component';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-vin-familiares',
  templateUrl: 'vinculacionesFamiliares.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class VinculacionesFamiliaresComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovpersona', { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild('lovpersonavinculada', { static: false })
  private lovPersonasVinculada: LovPersonasComponent;

  private tipoVinculacionFamiliar: TipoVinculacionFamiliarComponent;

  public ltipovinculacion: SelectItem[] = [{ label: '...', value: null }];
  private CVINCULACION_APODERADO = 27;
  public esnatural: boolean = false;
  msgs: Message[];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperVinculacionFamiliar', 'PERVINCFAMILIAR', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (!super.validaFiltrosRequeridos()) {
      return;
    }
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    if (this.mfiltros.pk_cpersona !== undefined) {
      this.registro.pk.cpersona = this.mfiltros.pk_cpersona;
    }

  }

  actualizar() {
    if (this.esnatural && this.validarVinculacionesNaturales()) {
      return;
    }
    if (!this.esnatural && this.AsignacionVinculacionesJuridicas()) {
      return;
    }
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonavinculada', 'i.pk.cpersona = t.pk.cpersonavinculada');
    consulta.addSubquery('TperTipoVinculacion', 'nombre', 'ntipovinculacion', 'i.pk = t.ctipovinculacion');
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.validarNroConyugue();
  }

  //Persona natural solo puede tener un conyugue
  validarNroConyugue() {
    let ctipovinculacionconyugue = 5;
    let tieneconyugue = false;
    for (let r of this.lregistros) {
      if (r.ctipovinculacion === ctipovinculacionconyugue) {
        tieneconyugue = true;
      }
    }
    // if (tieneconyugue) {
    //   this.ltipovinculacion = this.ltipovinculacion.filter(function (r) { return r.value !== ctipovinculacionconyugue }); // filtramos
    // }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    if (this.validarExisteConyugue()) {
      return;
    }
    if (!this.esnatural && !this.validarVinculacionesJuridicas()) {
      this.mostrarMensajeError("TIPO DE VINCULACIÓN PARA PERSONAS JURÍDICAS DEBE SER DE TIPO APODERADO");
      return;
    }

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

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.esnatural = (reg.registro.tp === 'N');
      // if (!this.esnatural) {
      //   this.mostrarMensajeWarn("NO SE PUEDE CREAR VINCULACIONES FAMILIARES PARA PERSONAS JURIDICAS");
      // }
      this.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.consultar();
    }
  }

  /**Muestra lov de personas vinculadas */
  mostrarLovPersonaVinculada(): void {
    this.lovPersonasVinculada.showDialog();
  }

  /**Retorno de lov de personas vinculadas */
  fijarLovPersonaVinculadaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      if (reg.registro.tp != undefined && reg.registro.tp == "J") {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'PERSONA JURÍDICA NO SE PUEDE VINCULAR' }];
        return;
      }
      this.registro.pk.cpersonavinculada = reg.registro.cpersona;
      this.registro.mdatos.npersonavinculada = reg.registro.nombre;

    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consTipoVinc = super.crearConsulta('TperTipoVinculacion', 'Y', 't.nombre', {}, {}, { esvinculacionfamiliar: true });
    consTipoVinc.cantidad = 100;
    this.addConsultaCatalogos('TIPOVINFAMILIAR', consTipoVinc, this.ltipovinculacion, super.llenaListaCatalogo, 'pk');
    this.ejecutarConsultaCatalogos();

  }

  cambiarTipoVinculacion(event: any): void {
    this.msgs = [];
    const tipoVinculacion = this.ltipovinculacion.find(
      t => t.value === this.registro.ctipovinculacion
    );

    this.registro.mdatos.ntipovinculacion = tipoVinculacion?.label ?? null;
    if (!this.esnatural && this.registro.ctipovinculacion !== this.CVINCULACION_APODERADO) { //APODERADO
      this.validarTipoVinculacion();
    }
  }

  private validarTipoVinculacion(): void {
    this.registro.ctipovinculacion = null;
    this.registro.mdatos.ntipovinculacion = null;
    this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'TIPO DE VINCULACIÓN PARA PERSONAS JURÍDICAS DEBE SER DE TIPO APODERADO' }];
  }

  validarExisteConyugue(): boolean {
    this.msgs = [];
    let cantidad = 0;
    if (this.registro.ctipovinculacion === 5) {
      cantidad++;
    }
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg: any = this.lregistros[i];
        if (reg.ctipovinculacion === 5) {
          cantidad++;
        }
      }
    }

    if (cantidad > 2) {

      this.mostrarMensajeError("USTED ESTÁ INGRESANDO MAS DE UN CONYUGUE");

      return true;
    }
    return false;
  }

  validarVinculacionesJuridicas(): boolean {
    return this.lregistros.every(item => item.ctipovinculacion === this.CVINCULACION_APODERADO);
  }

  validarVinculacionesNaturales(): boolean {
    this.msgs = [];
    if (this.registro.esnuevo) {
      if (this.registro.ctipovinculacion === this.CVINCULACION_APODERADO) {
        const duplicado = this.lregistros.some(reg => reg.pk.cpersonavinculada === this.registro.pk.cpersonavinculada && reg.ctipovinculacion === this.CVINCULACION_APODERADO);

        if (duplicado) {
          this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'PERSONA [' + this.registro.mdatos.npersonavinculada + '] YA SE ENCUENTRA REGISTRADO COMO APODERADO' }];
          return true;
        }
      }
    }

    if (!this.registro.esnuevo) {
      let cantVinculacionActualizar = this.lregistros.filter(item => (item.pk.cpersonavinculada === this.registro.pk.cpersonavinculada
        && item.ctipovinculacion === this.registro.ctipovinculacion
      )).length;
      if (cantVinculacionActualizar != 0) {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'LA PERSONA YA POSEE UNA VINCULACIÓN DEL MISMO TIPO' }];
        return true;
      }
      return false;
    }

    let cantVinculacionXpersona = this.lregistros.filter(item => item.pk.cpersonavinculada === this.registro.pk.cpersonavinculada).length;

    if (cantVinculacionXpersona === 0) {
      this.registro.pk.casignacion = 1;
      return false;
    }

    if (cantVinculacionXpersona === 1) {
      this.registro.pk.casignacion = 2;
      return false;
    }

    if (cantVinculacionXpersona >= 2) {
      this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'NO SE PERMITEN MÁS DE 2 VINCULACIONES PARA UNA MISMA PERSONA' }];
      return true;
    }
    return false;
  }

  AsignacionVinculacionesJuridicas(): boolean {
    this.msgs = [];

    if (this.registro.ctipovinculacion !== this.CVINCULACION_APODERADO) {
      this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'TIPO DE VINCULACIÓN PARA PERSONAS JURÍDICAS DEBE SER DE TIPO APODERADO' }];
      return true;
    }

    let cantVinculados = this.lregistros.length;
    if (this.registro.esnuevo && cantVinculados != 0) {
      this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'SOLO SE PERMITE UN APODERADO POR PERSONA JURÍDICA' }];
      return true;
    }

    if (this.registro.esnuevo) {
      this.registro.pk.casignacion = 1;
      return false;
    }
    return false;
  }
}
