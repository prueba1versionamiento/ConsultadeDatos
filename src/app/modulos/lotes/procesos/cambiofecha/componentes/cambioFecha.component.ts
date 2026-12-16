import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-cambio-fecha',
  templateUrl: 'cambioFecha.html',
  standalone: true,
  imports: [SharedModule, CardModule]
})
export class CambioFechaComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  errordependencialotes = false;

  fechacontable: string = '';

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenFechaContable', 'CAMBIOFECHA', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.limpiamsgprevios = true;

    if (this.lregistros?.length > 0) {
      this.fechacontable = this.integerToFormatoFecha(
        this.lregistros[0].pk.fcontable
      );
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

    this.appService.confirmationService.confirm({
      message: 'Está seguro que desea cambiar de fecha contable?',
      header: 'Confirmación',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      acceptIcon: 'pi pi-check',
      rejectIcon: 'pi pi-times',
      accept: () => {
        super.grabar({ multiplecommit: false });
      }
    });


  }

  ejecutarsinvalidaciones(): void {
    this.appService.confirmationService.confirm({
      message: 'Está seguro que desea cambiar de fecha contable sin ejecutar las validaciones?',
      header: 'Confirmación',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      acceptIcon: 'pi pi-check',
      rejectIcon: 'pi pi-times',
      accept: () => {
        this.rqMantenimiento.ejecutarsinvalidar = true;
        super.grabar({ multiplecommit: false });
      }
    });

  }


  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);

    if (resp.cod === 'OK') {
      this.enproceso = false;
      this.limpiamsgprevios = false;
      this.consultar();
    }

    if (resp.cod === 'LOT-0002' || resp.cod === 'LOT-0004') {
      this.errordependencialotes = true;
    }
  }


}
