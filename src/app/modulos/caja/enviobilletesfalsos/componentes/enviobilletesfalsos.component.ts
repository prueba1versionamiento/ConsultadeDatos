import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { RegistroBilletesFalsosComponent } from '../subcomponentes/caj.registrobilletesfalsos.component';
import { LovBilletesFalsosTransferenciaComponent } from '../../lov/lovtransferenciabilletesfalsos/componentes/lov.billetesFalsosTransferencia.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-envio-billetes-falsos',
  templateUrl: 'enviobilletesfalsos.html',
  standalone: true,
  imports: [FormsModule, SharedModule, LovUsuariosComponent, RegistroBilletesFalsosComponent]
})
export class EnvioBilletesFalsosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild(RegistroBilletesFalsosComponent, { static: true })
  private registroBilletesFalsos: RegistroBilletesFalsosComponent;

  @ViewChild(LovBilletesFalsosTransferenciaComponent, { static: true })
  private lovBilletesFalsos: LovBilletesFalsosTransferenciaComponent;

  cusuario: string;
  nusuario: string;
  usuarioDestinoValido: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'ENVIABILLETESFALSOS', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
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

  consultar() {
  }


  public postQuery(resp: any) {
    if (this.estaVacio(resp.USUARIODESTINO)) {
      this.usuarioDestinoValido = false;
      this.mostrarMensajeError('EL USUARIO DESTINO SELECCIONADO NO TIENE EL ROL DE ANALISTA DE OPERACIONES');
    } else {
      this.usuarioDestinoValido = true;
    }
  }
  grabar(): void {
    if (this.validarEnvio()) {
      this.rqMantenimiento.mdatos.ENVIOFORMULARIOBILLETESFALSOS = this.registroBilletesFalsos.formulariosSeleccionados;
      this.rqMantenimiento.mdatos.CANTIDADFORMULARIOS = this.registroBilletesFalsos.formulariosSeleccionados.length;
      this.rqMantenimiento.mdatos.CUSUARIODESTINO = this.cusuario;
      super.grabar()
    }
  }

  validarEnvio(): boolean {
    if (this.estaVacio(this.cusuario)) {
      this.mostrarMensajeError('NO SE HA SELECCIONADO A UN USUARIO DESTINO');
      return false;
    }
    if (this.registroBilletesFalsos.formulariosSeleccionados.length === 0) {
      this.mostrarMensajeError('NO SE HA SELECCIONADO FORMULARIOS PARA ENVIAR');
      return false;
    }
    if (!this.usuarioDestinoValido) {
      this.mostrarMensajeError('EL USUARIO DESTINO SELECCIONADO NO TIENE EL ROL DE ANALISTA DE OPERACIONES');
      return false;
    }
    return true;


  }

  public crearDtoMantenimiento() {
  }

  public postCommit(resp: any) {
    this.actualizar();
    this.registroBilletesFalsos.formulariosSeleccionados = [];
    this.cusuario = null;
    this.nusuario = null;
    this.registroBilletesFalsos.consultar();
  }

  crearDetalle(reg: any) {
  }

  limpiarRegistros() {
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (!this.estaVacio(resp.PERSONACUSTODIO)) {
      const custodio = resp.PERSONACUSTODIO;
      this.mcampos.cpersona = custodio.cpersona;
      this.mcampos.cusuario = custodio.cusuario;
      this.mcampos.npersona = custodio.mdatos.npersona;
    }
  }


  public descargarReporte(): void {

  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.mfiltrosigual.estatuscusuariocdetalle = 'ACT';
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.cusuario = reg.registro.mdatos.cusuario;
      this.nusuario = reg.registro.mdatos.npersona;
      this.consultaValidaRol(this.cusuario);
    }
  }

  consultaValidaRol(cusuario: String) {
    let mfiltrosUsuario: any = {
      'pk.crol =': ` 64 and pk.cusuario = '${cusuario}'`
    };
    const consultaUsuarioSelect = this.crearConsulta('TsegUsuarioRol', 'N', 't.pk.crol', {}, mfiltrosUsuario);
    this.addConsultaPorAlias('USUARIODESTINO', consultaUsuarioSelect);
    super.consultar();
  }

  mostrarLovTransferencia() {
    this.lovBilletesFalsos.mfiltros.procesado = 'I';
    this.lovBilletesFalsos.mfiltrosigual.cusuariodestino = this.appService.dtoServicios.mradicacion.cusuario;
    this.lovBilletesFalsos.showDialog();
  }
}
