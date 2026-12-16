import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-gestion-operacion',
  templateUrl: 'gestionOperacion.html',
  standalone: true,
  imports: [SharedModule],
})
export class GestionOperacionComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('asesoractual', { static: false })
  private lovUsuariosActual: LovUsuariosComponent;

  @ViewChild('asesordestino', { static: false })
  private lovUsuariosDestino: LovUsuariosComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'REASIGMASIVASESOR', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'COBCONSDEUDORESPORGESTOR';

    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.lregistros = resp.COBCONSDEUDORESPORGESTOR;
  }


  grabar(): void {
    this.rqMantenimiento.cpersonaactual = this.mcampos.cpersonaactual;
    this.rqMantenimiento.cpersonadestino = this.mcampos.cpersonadestino;
    super.grabar();
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  mostrarLovUsuariosActual(): void {
    this.lovUsuariosActual.showDialog();
  }

  fijarLovUsuariosActualSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersonaactual = reg.registro.mdatos.cpersona;
      this.mcampos.npersonaactual = reg.registro.mdatos.npersona;
    }
  }

  mostrarLovUsuariosDestino(): void {
    this.lovUsuariosDestino.showDialog();
  }

  fijarLovUsuariosDestinoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersonadestino = reg.registro.mdatos.cpersona;
      this.mcampos.npersonadestino = reg.registro.mdatos.npersona;
    }
  }

  public cargarPaginaRegistraAccion(reg: any) {
    const queryParams = { coperacion: reg.ope, cgestion: reg.cgestion };
    this.appService.cargarPagina('12-41', queryParams);
  }
}
