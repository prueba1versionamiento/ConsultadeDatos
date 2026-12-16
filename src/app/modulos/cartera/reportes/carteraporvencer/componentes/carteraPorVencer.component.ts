import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-cartera-por-vencer',
  templateUrl: 'carteraPorVencer.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, JasperModule],
})
export class CarteraPorVencerComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild('carporvencer', { static: false })
  public jaspercarvencer: JasperComponent;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

  public muestracobranza = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'CARTERAPORVENCER', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.mfiltros.finicio = this.fechaactual;
    if (this.tran === 623) {
      this.muestracobranza = false;
    }
  }


  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    if (this.tran === 623 || this.tran === 626) {
      this.lovUsuarios.mostrarSucursal = false;
      this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    }
    this.lovUsuarios.showDialog();

  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
    }
  }

  public descargarReporte(): void {
    this.jaspercarvencer.nombreReporteJasper = '7/carteraporvencer.jasper';
    this.jaspercarvencer.nombreArchivo = 'CARTERA-POR-VENCER';

    // Agregar parametros
    this.jaspercarvencer.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
    this.jaspercarvencer.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
    //parametros para no alterar el jasper    
    this.jaspercarvencer.parametros.cagenciaope = 0
    this.jaspercarvencer.parametros.csucursalope = 0
    this.jaspercarvencer.parametros.cusuarioejecutivo = this.mfiltros.cusuario === undefined ? '0' : this.mfiltros.cusuario;
    this.jaspercarvencer.parametros.nasesor = this.mcampos.npersona;
    if (this.tran == 623 || this.tran === 626) {
      this.jaspercarvencer.parametros.cusuarioejecutivo = this.mfiltros.cusuario === undefined ? '0' : this.mfiltros.cusuario;
      this.jaspercarvencer.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
      this.jaspercarvencer.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
      if (this.tran == 623) {
        this.jaspercarvencer.parametros.cusuarioejecutivo = this.appService.dtoServicios.mradicacion.cusuario;
        this.jaspercarvencer.parametros.nasesor = this.appService.dtoServicios.mradicacion.np;
      }
    }
    this.jaspercarvencer.generaReporteCore();
  }

}
